"use client";
import React, { useEffect, useState } from "react";

function splitDuration(ms) {
  const safe = Math.max(0, ms);
  const totalSec = Math.floor(safe / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

const pad = (n) => String(n).padStart(2, "0");

export default function CountdownCard({
  targetAt,
  serverTime,
  onExpire,
  compact = false,
  className = "",
}) {
  // Offset between server clock and local device clock to prevent clock-skew bugs
  const [clockOffset] = useState(() => {
    if (!serverTime) return 0;
    const serverMs = new Date(serverTime).getTime();
    return Number.isNaN(serverMs) ? 0 : serverMs - Date.now();
  });

  const [remaining, setRemaining] = useState(() => {
    if (!targetAt) return 0;
    const targetMs = new Date(targetAt).getTime();
    if (Number.isNaN(targetMs)) return 0;
    return Math.max(0, targetMs - (Date.now() + clockOffset));
  });

  useEffect(() => {
    if (!targetAt) return;
    const targetMs = new Date(targetAt).getTime();
    if (Number.isNaN(targetMs)) return;

    let expiredFired = false;
    const tick = () => {
      const next = Math.max(0, targetMs - (Date.now() + clockOffset));
      setRemaining(next);
      if (next <= 0 && !expiredFired) {
        expiredFired = true;
        onExpire?.();
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetAt, clockOffset, onExpire]);

  const { days, hours, minutes, seconds } = splitDuration(remaining);
  const cells = [
    { label: "DAY", value: pad(days) },
    { label: "HRS", value: pad(hours) },
    { label: "MIN", value: pad(minutes) },
    { label: "SEC", value: pad(seconds) },
  ];

  return (
    <div
      className={`bg-white rounded-xl shadow-lg border border-gray-100 grid grid-cols-4 divide-x divide-gray-200 ${
        compact ? "py-2.5 px-1" : "py-4 px-2 sm:px-4"
      } ${className}`}
    >
      {cells.map((cell) => (
        <div key={cell.label} className="flex flex-col items-center justify-center px-2">
          <span
            className={`font-bold text-gray-900 tabular-nums leading-none ${
              compact ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl md:text-4xl"
            }`}
          >
            {cell.value}
          </span>
          <span
            className={`font-semibold tracking-wider text-gray-400 mt-1 ${
              compact ? "text-[10px]" : "text-[11px] sm:text-xs"
            }`}
          >
            {cell.label}
          </span>
        </div>
      ))}
    </div>
  );
}
