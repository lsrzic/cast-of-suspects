"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

/**
 * Wires up the motion layer for the design option previews:
 * - [data-fx] elements get `is-in` when they scroll into view (scroll reveals)
 * - [data-fx-pointer] elements get --mx/--my CSS vars that follow the pointer (spotlights, parallax)
 * - [data-fx-tilt] elements tilt in 3D towards the pointer
 * - --scroll on <html> tracks scroll progress for scroll-linked effects
 */
export function FxRoot() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("fx-ready");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    document.querySelectorAll("[data-fx]").forEach((el) => io.observe(el));

    const pointerEls = Array.from(document.querySelectorAll<HTMLElement>("[data-fx-pointer]"));
    const tiltEls = Array.from(document.querySelectorAll<HTMLElement>("[data-fx-tilt]"));
    const onMove = (ev: PointerEvent) => {
      for (const el of pointerEls) {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${ev.clientX - r.left}px`);
        el.style.setProperty("--my", `${ev.clientY - r.top}px`);
        el.style.setProperty("--px", `${((ev.clientX - r.left) / r.width - 0.5).toFixed(3)}`);
        el.style.setProperty("--py", `${((ev.clientY - r.top) / r.height - 0.5).toFixed(3)}`);
      }
    };
    const tiltHandlers = tiltEls.map((el) => {
      const move = (ev: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--tx", `${(x * 14).toFixed(2)}deg`);
        el.style.setProperty("--ty", `${(-y * 14).toFixed(2)}deg`);
      };
      const leave = () => {
        el.style.setProperty("--tx", "0deg");
        el.style.setProperty("--ty", "0deg");
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty("--scroll", `${max > 0 ? window.scrollY / max : 0}`);
      root.style.setProperty("--scroll-y", `${window.scrollY}`);
    };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      tiltHandlers.forEach((off) => off());
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      root.classList.remove("fx-ready");
    };
  }, []);
  return null;
}

/** Splits a line into words that rise into view one after another. */
export function Words({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span data-fx="words" className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden="true">
            <span style={{ ["--i" as string]: i, ["--d" as string]: `${delay}ms` }}>{w}</span>
          </span>{" "}
        </Fragment>
      ))}
    </span>
  );
}

/** Live clock-style counter that ticks up when scrolled into view. */
export function CountUp({ to, prefix = "", suffix = "", decimals = 0 }: { to: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 1400);
        setV(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <span ref={ref}>
      {prefix}
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export interface HoverItem {
  href: string;
  title: string;
  meta: string;
  image: string;
  alt: string;
}

/** Index list where hovering a row floats its image beside the cursor. */
export function HoverImageList({ items, rowClass, titleClass, metaClass, titleStyle }: {
  items: HoverItem[];
  rowClass: string;
  titleClass: string;
  metaClass: string;
  titleStyle?: React.CSSProperties;
}) {
  const [active, setActive] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={wrap}
      className="relative"
      onPointerMove={(e) => {
        const r = wrap.current!.getBoundingClientRect();
        setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onPointerLeave={() => setActive(null)}
    >
      {items.map((it, i) => (
        <Link
          key={it.href}
          href={it.href}
          className={`${rowClass} ${active !== null && active !== i ? "opacity-30" : ""}`}
          onPointerEnter={() => setActive(i)}
        >
          <span className={metaClass}>{String(i + 1).padStart(2, "0")}</span>
          <span className={titleClass} style={titleStyle}>{it.title}</span>
          <span className={metaClass}>{it.meta}</span>
        </Link>
      ))}
      <div
        className="pointer-events-none absolute top-0 left-0 z-20 hidden h-[340px] w-[270px] overflow-hidden transition-[opacity,transform] duration-500 ease-out lg:block"
        style={{
          transform: `translate3d(${pos.x - 135}px, ${pos.y - 170}px, 0) rotate(${active === null ? 0 : (active % 2 ? 3 : -3)}deg) scale(${active === null ? 0.85 : 1})`,
          opacity: active === null ? 0 : 1,
        }}
      >
        {items.map((it, i) => (
          <Image
            key={it.href}
            src={it.image}
            alt=""
            fill
            sizes="270px"
            className={`object-cover transition-opacity duration-300 ${active === i ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
    </div>
  );
}
