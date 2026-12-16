"use client";

import { useEffect, useState } from "react";

/**
 * The bar never moves backwards in this browser session, and a still bar
 * explains itself. While nobody is writing, this asks the server to resume.
 */
export default function KitProgress({
  orderId,
  token,
  percent,
  label,
  stale,
  needsResume,
  email,
  emailOn,
}: {
  orderId: string;
  token: string;
  percent: number;
  label: string;
  stale: boolean;
  needsResume: boolean;
  email: string;
  emailOn: boolean;
}) {
  const [floor, setFloor] = useState({ percent, label });
  // Remember the furthest point this page has shown, so a stale refresh cannot walk the bar backwards.
  if (percent > floor.percent || (percent === floor.percent && label !== floor.label)) {
    setFloor({ percent, label });
  }

  useEffect(() => {
    if (!needsResume) return;
    let stop = false;
    const kick = () => {
      if (stop) return;
      fetch(`/api/kit/${orderId}/resume?t=${encodeURIComponent(token)}`, { method: "POST" }).catch(() => undefined);
    };
    kick();
    const timer = setInterval(kick, 15_000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [needsResume, orderId, token]);

  const shown = Math.max(floor.percent, percent);
  const shownLabel = percent >= floor.percent ? label : floor.label;

  return (
    <>
      <div
        className="mt-8 h-4 w-full overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuenow={shown}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Kit progress"
      >
        <div className="h-full rounded-full bg-pounamu transition-all duration-700" style={{ width: `${shown}%` }} />
      </div>
      <p className="mt-3 flex justify-between text-sm">
        <span className="font-bold">{shownLabel}</span>
        <span className="text-muted">{shown}%</span>
      </p>
      {stale ? (
        <p className="mt-6 leading-relaxed">
          This is taking a little longer than usual. We&apos;ll email it to <strong>{email}</strong> as soon as it&apos;s ready, so you
          can leave this page.
        </p>
      ) : (
        <p className="mt-6 leading-relaxed">
          This takes about 3 minutes. Your download will appear right here
          {emailOn ? (
            <>
              , and we&apos;ll also email it to <strong>{email}</strong>
            </>
          ) : null}
          .
        </p>
      )}
    </>
  );
}
