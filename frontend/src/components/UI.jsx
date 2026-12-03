import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Star, X } from "lucide-react";

const TONES = {
  Available: "text-teal border-teal/40 bg-teal/10", Completed: "text-teal border-teal/40 bg-teal/10",
  "On a ride": "text-amber border-amber/30 bg-amber/10", Pending: "text-amber border-amber/30 bg-amber/10",
  Accepted: "text-sky-800 border-sky-700/25 bg-sky-100", Arrived: "text-violet-800 border-violet-700/25 bg-violet-100",
  "In Progress": "text-amber border-amber/30 bg-amber/10",
};
export function Badge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${TONES[status] || "text-muted border-ink/15 bg-ink/5"}`}>
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${["Available", "In Progress"].includes(status) ? "animate-pulse" : ""}`} />{status}
    </span>
  );
}

// Analog speedometer arc: value is 0 to 1
export function Gauge({ value, big, small, className = "w-56" }) {
  const [v, setV] = useState(0);
  useEffect(() => { const f = requestAnimationFrame(() => setV(Math.min(Math.max(value, 0), 1))); return () => cancelAnimationFrame(f); }, [value]);
  const arc = "M 38.3 153.7 A 80 80 0 1 1 161.7 153.7";
  return (
    <div className={className}>
      <svg viewBox="0 0 200 200" className="w-full" role="img" aria-label={`${big} ${small}`}>
        <circle cx="100" cy="102" r="96" fill="#fffdf9" stroke="#d8cbb8" strokeOpacity="1" strokeWidth="3" />
        <path d={arc} fill="none" stroke="#eee5d6" strokeWidth="9" strokeLinecap="round" pathLength="100" />
        <path d={arc} fill="none" stroke="#c4765a" strokeWidth="9" strokeLinecap="round" pathLength="100" strokeDasharray={`${v * 100} 200`} style={{ transition: "stroke-dasharray 1s ease", opacity: v > 0.005 ? 1 : 0 }} />
        {Array.from({ length: 21 }, (_, i) => <line key={i} x1="100" y1="34" x2="100" y2={i % 5 ? 39 : 44} stroke="#2f3e46" strokeOpacity={i % 5 ? 0.35 : 0.8} strokeWidth="1.5" transform={`rotate(${-130 + i * 13} 100 102)`} />)}
        <g style={{ transform: `rotate(${-130 + v * 260}deg)`, transformOrigin: "100px 102px", transition: "transform 1s cubic-bezier(.3,1.4,.5,1)" }}>
          <path d="M97 102 L100 44 L103 102 Z" fill="#3f746c" />
        </g>
        <circle cx="100" cy="102" r="9" fill="#2f3e46" /><circle cx="100" cy="102" r="3" fill="#fffdf9" />
        <text x="100" y="142" textAnchor="middle" fill="#2f3e46" fontSize="30" style={{ fontFamily: "var(--font-display)" }}>{big}</text>
        <text x="100" y="160" textAnchor="middle" fill="#5f6b70" fontSize="9" letterSpacing="2">{small}</text>
      </svg>
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex items-center gap-3 text-left text-sm">
      <span className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition ${checked ? "border-amber bg-amber/25" : "border-ink/25 bg-sand"}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-gradient-to-br from-white to-slate-400 shadow-lg transition-all duration-300 ${checked ? "left-[26px]" : "left-0.5"}`} />
      </span>
      {label}
    </button>
  );
}

export function Stars({ value, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" aria-label={`${n} star`} disabled={!onRate} onMouseEnter={() => onRate && setHover(n)} onClick={() => onRate?.(n)} className="transition enabled:hover:scale-125 disabled:cursor-default">
          <Star size={20} className={n <= (hover || value) ? "fill-amber text-amber" : "text-ink/20"} />
        </button>
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return createPortal(
    <div className="fade fixed inset-0 z-[70] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()} className="panel pop max-h-[90vh] w-full max-w-md overflow-y-auto !bg-panel">
        <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-3xl">{title}</h2><button aria-label="Close" onClick={onClose} className="rounded-full p-2 transition hover:rotate-90 hover:bg-ink/10"><X size={18} /></button></div>
        {children}
      </div>
    </div>, document.body
  );
}

export function Empty({ title, children }) {
  return <div className="panel fade flex flex-col items-center gap-4 py-12 text-center"><p className="font-display text-3xl text-muted">{title}</p>{children}</div>;
}
