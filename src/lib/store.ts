import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";
import type { Order, OrderStatus } from "./types";

/**
 * Orders and files. Uses Supabase when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 * are set; otherwise a local folder (.data/) for development and tests.
 */
export interface Store {
  createOrder(o: Order): Promise<void>;
  getOrder(id: string): Promise<Order | null>;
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
    const { error } = await this.db.from("orders").insert({ id: o.id, status: o.status, data: o });
    if (error) throw new Error(`createOrder: ${error.message}`);
  }
  async getOrder(id: string) {
    const { data, error } = await this.db.from("orders").select("data").eq("id", id).maybeSingle();
    if (error) throw new Error(`getOrder: ${error.message}`);
    return (data?.data as Order) ?? null;
  }
  async updateOrder(id: string, patch: Partial<Order>) {
    const cur = await this.getOrder(id);
    if (!cur) throw new Error(`Order ${id} not found`);
    const next: Order = { ...cur, ...patch, updated_at: new Date().toISOString() };
    const { error } = await this.db.from("orders").update({ status: next.status, data: next }).eq("id", id);
    if (error) throw new Error(`updateOrder: ${error.message}`);
    return next;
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
  constructor(private root: string) {}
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
  async updateOrder(id: string, patch: Partial<Order>) {
    const cur = await this.getOrder(id);
    if (!cur) throw new Error(`Order ${id} not found`);
    const next: Order = { ...cur, ...patch, updated_at: new Date().toISOString() };
    await fs.writeFile(this.orderPath(id), JSON.stringify(next, null, 2));
    return next;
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

let store: Store | null = null;
export function getStore(): Store {
  if (store) return store;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  store = url && key
    ? new SupabaseStore(createClient(url, key, { auth: { persistSession: false } }))
    : new LocalStore(process.env.LOCAL_DATA_DIR ?? path.join(process.cwd(), ".data"));
  return store;
}
