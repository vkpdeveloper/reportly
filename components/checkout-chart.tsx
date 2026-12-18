"use client";

import { useState, type PointerEvent } from "react";

const times = [620, 590, 600, 500, 470, 480, 410];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const points = times.map((ms, i) => [28 + i * 56, 12 + (620 - ms) / 2]);

export function CheckoutChart() {
  const [day, setDay] = useState(6);
  const line = points.map(([x, y]) => `${x},${y}`).join(" ");
  function inspect(event: PointerEvent<SVGSVGElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const index = Math.round((((event.clientX - left) / width) * 396 - 28) / 56);
    setDay(Math.max(0, Math.min(times.length - 1, index)));
  }
  return (
    <figure className="mt-7">
      <figcaption className="mb-4 flex items-baseline justify-between font-medium">
        Checkout p95
        <output className="font-mono text-sm text-calm">
          {days[day]} · {times[day]} ms
        </output>
      </figcaption>
      <svg
        viewBox="0 0 396 130"
        aria-hidden="true"
        className="w-full cursor-crosshair"
        onPointerMove={inspect}
        onPointerDown={inspect}
      >
        <path d="M0 12H396 M0 65H396 M0 117H396" stroke="var(--line-2)" strokeDasharray="4 4" />
        <defs>
          <linearGradient id="area" x2="0" y2="1">
            <stop stopColor="var(--calm)" stopOpacity=".22" />
            <stop offset="1" stopColor="var(--calm)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`28,128 ${line} 364,128`} fill="url(#area)" />
        <path d={`M${points[day][0]} 4V128`} stroke="var(--dim)" strokeDasharray="2 3" />
        <polyline points={line} fill="none" stroke="var(--calm)" strokeWidth="2" strokeLinejoin="round" />
        <circle cx={points[day][0]} cy={points[day][1]} r="4" fill="var(--calm)" stroke="var(--bg)" strokeWidth="1.5" />
      </svg>
      <div className="mt-1 flex justify-between font-mono text-sm text-dim">
        {days.map((name, i) => (
          <button
            key={name}
            className="min-h-10 flex-1 cursor-pointer aria-pressed:text-calm"
            aria-pressed={i === day}
            onPointerEnter={() => setDay(i)}
            onClick={() => setDay(i)}
            onFocus={() => setDay(i)}
          >
            {name}
          </button>
        ))}
      </div>
    </figure>
  );
}
