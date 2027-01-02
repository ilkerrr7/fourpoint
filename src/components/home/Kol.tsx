"use client";

import { useEffect, useRef } from "react";

/** Parmakla yürütme kolu, telefon ve tablette. Yukarı +y. Parmak kalkınca karakter durur. */
export function Kol({ yon }: { yon: (x: number, y: number) => void }) {
  const top = useRef<HTMLElement>(null);
  const yonRef = useRef(yon);
  useEffect(() => { yonRef.current = yon; });
  useEffect(() => () => yonRef.current(0, 0), []);

  const ver = (x: number, y: number) => {
    if (top.current) top.current.style.transform = `translate(${x * 34}px, ${-y * 34}px)`;
    yon(Math.abs(x) + Math.abs(y) < 0.16 ? 0 : x, Math.abs(x) + Math.abs(y) < 0.16 ? 0 : y);
  };
  const oku = (e: React.PointerEvent<HTMLDivElement>) => {
    const k = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - k.left - k.width / 2) / 40;
    const y = (k.top + k.height / 2 - e.clientY) / 40;
    const b = Math.max(1, Math.hypot(x, y));
    ver(x / b, y / b);
  };
  return (
    <div
      className="kol"
      aria-hidden="true"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); oku(e); }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) oku(e); }}
      onLostPointerCapture={() => ver(0, 0)}
    >
      <i ref={top} />
    </div>
  );
}
