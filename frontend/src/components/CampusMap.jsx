import { PLACES, place } from "../data";

const COLORS = { dorm: "#3f746c", campus: "#2f3e46", party: "#b4537a", town: "#c07c25" };

// Route follows the road grid: across first, then up or down
export const routePoints = (a, b) => { const p = place(a), q = place(b); return [[p.x, p.y], [q.x, p.y], [q.x, q.y]]; };
export function pointAt(points, t) {
  const legs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = t * legs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < legs.length; i++) {
    if (left <= legs[i] && legs[i]) {
      const k = left / legs[i];
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k];
    }
    left -= legs[i];
  }
  return points[points.length - 1];
}

function CarPin({ x, y, color, label, onClick }) {
  return (
    <g style={{ transform: `translate(${x}px, ${y}px)`, transition: "transform 1s linear" }} onClick={onClick} className={onClick ? "cursor-pointer" : ""}>
      <circle r="24" fill={color} opacity=".22" className="animate-pulse" />
      <circle r="15" fill="#fffdf9" stroke={color} strokeWidth="3" />
      <path d="M-9 4 v-4 l3-1 3-5 h7 l3 5 3 1 v4 z" fill={color} /><circle cx="-4" cy="5" r="2.5" fill="#2f3e46" /><circle cx="5" cy="5" r="2.5" fill="#2f3e46" />
      {label && <text y="-24" textAnchor="middle" fill="#2f3e46" fontSize="17" letterSpacing="1.5" style={{ fontFamily: "var(--font-display)", paintOrder: "stroke" }} stroke="#fffdf9" strokeWidth="4">{label}</text>}
    </g>
  );
}

export default function CampusMap({ from, to, onPlace, cars = [], route, className = "" }) {
  return (
    <svg viewBox="0 0 1000 620" className={`w-full rounded-2xl bg-[#f3ecdf] ${className}`} aria-label="Illustrated map of the sample campus and town">
      <rect x="170" y="150" width="160" height="220" rx="18" fill="#d5e6d3" />
      <rect x="610" y="290" width="215" height="200" rx="18" fill="#f4e1cc" />
      <path d="M0 592 Q250 555 520 590 T1000 575 V620 H0Z" fill="#cfe3e6" />
      {[120, 260, 400, 520].map((y) => <g key={y}><path d={`M40 ${y}H960`} stroke="#ffffff" strokeWidth="18" strokeLinecap="round" /><path d={`M40 ${y}H960`} stroke="#ddd2c0" strokeDasharray="8 12" /></g>)}
      {[140, 360, 580, 720, 860].map((x) => <g key={x}><path d={`M${x} 55V555`} stroke="#ffffff" strokeWidth="18" strokeLinecap="round" /><path d={`M${x} 55V555`} stroke="#ddd2c0" strokeDasharray="8 12" /></g>)}
      <text x="250" y="200" textAnchor="middle" fill="#3f746c" opacity=".5" fontSize="22" letterSpacing="4" style={{ fontFamily: "var(--font-display)" }}>CAMPUS QUAD</text>
      <text x="790" y="215" textAnchor="middle" fill="#a96a2c" opacity=".7" fontSize="24" letterSpacing="6" style={{ fontFamily: "var(--font-display)" }}>DOWNTOWN</text>
      {route && <><polyline points={route.join(" ")} fill="none" stroke="#c4765a" strokeWidth="9" strokeOpacity=".25" strokeLinejoin="round" /><polyline points={route.join(" ")} fill="none" stroke="#ad5a40" strokeWidth="4" strokeDasharray="12 8" strokeLinejoin="round" className="dash" /></>}
      {PLACES.map((p) => {
        const chosen = p.name === from ? "PICKUP" : p.name === to ? "DROP-OFF" : null;
        return (
          <g key={p.name} onClick={() => onPlace?.(p.name)} className={onPlace ? "group cursor-pointer" : ""} role={onPlace ? "button" : undefined} tabIndex={onPlace ? 0 : undefined} aria-label={onPlace ? p.name : undefined} onKeyDown={(e) => { if (onPlace && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onPlace(p.name); } }}>
            <circle cx={p.x} cy={p.y} r="26" fill="transparent" />
            <circle cx={p.x} cy={p.y} r={chosen ? 13 : 8} fill={chosen ? "#ad5a40" : "#fffdf9"} stroke={chosen ? "#fff" : COLORS[p.kind]} strokeWidth="4" className="transition-all group-hover:[r:13px]" />
            <text x={p.x} y={p.y + 36} textAnchor="middle" fill="#2f3e46" fontSize="15" fontWeight="600" stroke="#f3ecdf" strokeWidth="4" style={{ paintOrder: "stroke" }}>{p.name}</text>
            {chosen && <g className="pop" style={{ transformOrigin: `${p.x}px ${p.y}px` }}><rect x={p.x - 46} y={p.y - 48} width="92" height="24" rx="12" fill="#ad5a40" /><text x={p.x} y={p.y - 31} textAnchor="middle" fill="#fff" fontSize="17" style={{ fontFamily: "var(--font-display)" }}>{chosen}</text></g>}
          </g>
        );
      })}
      {cars.map(({ key, ...car }) => <CarPin key={key} {...car} />)}
    </svg>
  );
}
