import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";
import { applyOrderPatch } from "./generation";
import type { Order, OrderStatus } from "./types";

/**
 * Orders and files. Uses Supabase when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 * are set; otherwise a local folder (.data/) for development and tests.
 */
export interface Store {
  createOrder(o: Order): Promise<void>;
  getOrder(id: string): Promise<Order | null>;
  /**
   * Writes `patch` only if the order's version still equals `expectedUpdatedAt`.
   * Returns null when another writer got there first. Progress and draft patches
   * are merged so a late write cannot move the bar backwards or drop a finished booklet.
   */
  compareAndSwap(id: string, expectedUpdatedAt: string, patch: Partial<Order>): Promise<Order | null>;
  updateOrder(id: string, patch: Partial<Order>): Promise<Order>;
  listOrders(statuses: OrderStatus[]): Promise<Order[]>;
  putFile(bucket: Bucket, key: string, data: Buffer | Uint8Array, contentType: string): Promise<void>;
  getFile(bucket: Bucket, key: string): Promise<Buffer | null>;
  deleteFiles(bucket: Bucket, keys: string[]): Promise<void>;
}

export type Bucket = "photos" | "kits";

// ---------- Supabase ----------

class SupabaseStore implements Store {
  constructor(private db: SupabaseClient) {}

  async createOrder(o: Order) {
    const { error } = await this.db.from("orders").insert({ id: o.id, status: o.status, data: o, updated_at: o.updated_at });
    if (error) throw new Error(`createOrder: ${error.message}`);
  }
  async getOrder(id: string) {
    const { data, error } = await this.db.from("orders").select("data, updated_at").eq("id", id).maybeSingle();
    if (error) throw new Error(`getOrder: ${error.message}`);
    if (!data?.data) return null;
    return withRowVersion(data.data as Order, data.updated_at);
  }
  async compareAndSwap(id: string, expectedUpdatedAt: string, patch: Partial<Order>) {
    const cur = await this.getOrder(id);
    if (!cur || cur.updated_at !== expectedUpdatedAt) return null;
    const next = applyOrderPatch(cur, patch);
    // The version check is the orders.updated_at column, echoed back exactly as read.
    // Two overlapping runs cannot both match the same version.
    const { data, error } = await this.db
      .from("orders")
      .update({ status: next.status, data: next, updated_at: next.updated_at })
      .eq("id", id)
      .eq("updated_at", expectedUpdatedAt)
      .select("data, updated_at");
    if (error) throw new Error(`compareAndSwap: ${error.message}`);
    const row = data?.[0];
    if (row?.data) return withRowVersion(row.data as Order, row.updated_at);
    const after = await this.getOrder(id);
    if (after && patch.generation?.token && after.generation?.token === patch.generation.token) return after;
    return null;
  }
  async updateOrder(id: string, patch: Partial<Order>) {
    for (let i = 0; i < 8; i++) {
      const cur = await this.getOrder(id);
      if (!cur) throw new Error(`Order ${id} not found`);
      const next = await this.compareAndSwap(id, cur.updated_at, patch);
      if (next) return next;
    }
    throw new Error(`Order ${id} changed while saving`);
  }
  async listOrders(statuses: OrderStatus[]) {
    const { data, error } = await this.db.from("orders").select("data").in("status", statuses).limit(500);
    if (error) throw new Error(`listOrders: ${error.message}`);
    return (data ?? []).map((r) => r.data as Order);
  }
  async putFile(bucket: Bucket, key: string, data: Buffer | Uint8Array, contentType: string) {
    const { error } = await this.db.storage.from(bucket).upload(key, data, { contentType, upsert: true });
    if (error) throw new Error(`putFile: ${error.message}`);
  }
  async getFile(bucket: Bucket, key: string) {
    const { data, error } = await this.db.storage.from(bucket).download(key);
    if (error || !data) return null;
    return Buffer.from(await data.arrayBuffer());
  }
  async deleteFiles(bucket: Bucket, keys: string[]) {
    if (!keys.length) return;
    const { error } = await this.db.storage.from(bucket).remove(keys);
    if (error) throw new Error(`deleteFiles: ${error.message}`);
  }
}

// ---------- Local folder ----------

class LocalStore implements Store {
  private tails = new Map<string, Promise<void>>();
  constructor(private root: string) {}
  /** One writer at a time per order, so a compare-and-swap cannot interleave with itself. */
  private async locked<T>(id: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.tails.get(id) ?? Promise.resolve();
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    this.tails.set(id, prev.then(() => gate));
    await prev;
    try {
      return await fn();
    } finally {
      release();
    }
  }
  private orderPath(id: string) {
    if (!/^[\w-]+$/.test(id)) throw new Error("bad order id");
    return path.join(this.root, "orders", `${id}.json`);
  }
  private filePath(bucket: Bucket, key: string) {
    const p = path.join(this.root, bucket, key);
    if (!p.startsWith(path.join(this.root, bucket))) throw new Error("bad key");
    return p;
  }
  async createOrder(o: Order) {
    await fs.mkdir(path.dirname(this.orderPath(o.id)), { recursive: true });
    await fs.writeFile(this.orderPath(o.id), JSON.stringify(o, null, 2));
  }
  async getOrder(id: string) {
    try {
      return JSON.parse(await fs.readFile(this.orderPath(id), "utf8")) as Order;
    } catch {
      return null;
    }
  }
  async compareAndSwap(id: string, expectedUpdatedAt: string, patch: Partial<Order>) {
    return this.locked(id, async () => {
      const cur = await this.getOrder(id);
      if (!cur || cur.updated_at !== expectedUpdatedAt) return null;
      const next = applyOrderPatch(cur, patch);
      await fs.writeFile(this.orderPath(id), JSON.stringify(next, null, 2));
      return next;
    });
  }
  async updateOrder(id: string, patch: Partial<Order>) {
    for (let i = 0; i < 8; i++) {
      const cur = await this.getOrder(id);
      if (!cur) throw new Error(`Order ${id} not found`);
      const next = await this.compareAndSwap(id, cur.updated_at, patch);
      if (next) return next;
    }
    throw new Error(`Order ${id} changed while saving`);
  }
  async listOrders(statuses: OrderStatus[]) {
    const dir = path.join(this.root, "orders");
    const files = await fs.readdir(dir).catch(() => [] as string[]);
    const all = await Promise.all(files.map(async (f) => JSON.parse(await fs.readFile(path.join(dir, f), "utf8")) as Order));
    return all.filter((o) => statuses.includes(o.status));
  }
  async putFile(bucket: Bucket, key: string, data: Buffer | Uint8Array) {
    const p = this.filePath(bucket, key);
    await fs.mkdir(path.dirname(p), { recursive: true });
    await fs.writeFile(p, data);
  }
  async getFile(bucket: Bucket, key: string) {
    try {
      return await fs.readFile(this.filePath(bucket, key));
    } catch {
      return null;
    }
  }
  async deleteFiles(bucket: Bucket, keys: string[]) {
    await Promise.all(keys.map((k) => fs.rm(this.filePath(bucket, k), { force: true })));
  }
}

/** The column value is the compare-and-swap version. Echo it as stored so the next update matches. */
function withRowVersion(order: Order, columnUpdatedAt: unknown): Order {
  if (columnUpdatedAt == null || columnUpdatedAt === "") return order;
  return { ...order, updated_at: String(columnUpdatedAt) };
}

let store: Store | null = null;
export function createLocalStore(root: string): Store {
  return new LocalStore(root);
}
export function getStore(): Store {
  if (store) return store;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  store = url && key
    ? new SupabaseStore(createClient(url, key, { auth: { persistSession: false } }))
    : new LocalStore(process.env.LOCAL_DATA_DIR ?? path.join(process.cwd(), ".data"));
  return store;
}
