// Photo order: your file in public/cars, then Wikimedia Commons, then a drawing as a last resort.
import { useId, useState } from "react";

const SHAPES = {
  muscle: { body: "M22 118 Q24 96 52 92 L118 86 L168 54 Q176 48 190 48 L252 48 Q266 49 280 60 L312 84 L370 90 Q384 94 384 112 L380 126 L26 126 Z", glass: "M132 86 L174 58 Q180 54 190 54 L212 54 L212 86 Z M220 54 L250 54 Q262 55 272 63 L298 86 L220 86 Z" },
  convertible: { body: "M20 116 Q22 94 54 90 L140 86 Q190 94 262 86 Q300 78 352 86 Q386 92 384 114 L380 126 L24 126 Z", glass: "M138 86 L166 56 L174 56 L156 86 Z", seats: true },
  wagon: { body: "M22 118 Q24 96 50 92 L108 86 L146 50 Q152 44 166 44 L354 44 Q370 46 374 62 L384 94 L382 126 L26 126 Z", glass: "M122 84 L154 52 L200 52 L200 84 Z M208 52 L276 52 L276 84 L208 84 Z M284 52 L354 52 Q364 53 366 64 L370 84 L284 84 Z", wood: true },
  fins: { body: "M16 116 Q18 98 46 94 L126 88 L166 60 Q174 54 188 54 L256 54 Q268 56 280 66 L298 84 L346 86 L388 52 L390 112 L382 126 L20 126 Z", glass: "M140 88 L172 66 Q178 60 188 60 L214 60 L214 86 Z M222 60 L254 60 Q264 62 272 69 L288 84 L222 86 Z" },
};

const commons = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replaceAll(" ", "_"))}?width=1200`;
export const creditUrl = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`;

export default function CarArt({ driver, className = "" }) {
  const sources = [driver.photo, driver.file && commons(driver.file)].filter(Boolean);
  const [failed, setFailed] = useState([]);
  const src = sources.find((s) => !failed.includes(s));
  if (src) return <img key={src} src={src} alt={driver.car} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed((f) => [...f, src])} className={`rounded-2xl bg-sand object-cover ${className}`} />;
  return <Drawing driver={driver} className={className} />;
}

function Drawing({ driver, className }) {
  const id = useId();
  const s = SHAPES[driver.body] || SHAPES.muscle;
  return (
    <svg viewBox="0 0 400 170" className={className} role="img" aria-label={`Illustration for ${driver.car}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".4" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".45" />
        </linearGradient>
      </defs>
      <ellipse cx="202" cy="150" rx="184" ry="9" fill="#000" opacity=".5" />
      {s.seats && <path d="M196 90 q4-24 20-22 q12 3 9 22 Z M240 88 q4-22 20-20 q12 3 9 20 Z" fill="#7c2d12" />}
      <path d={s.body} fill={driver.paint || "#14b8a6"} />
      <path d={s.body} fill={`url(#${id})`} />
      <path d={s.glass} fill="#0f172a" stroke="#e5e7eb" strokeWidth="3" strokeLinejoin="round" />
      {s.wood && <rect x="120" y="96" width="250" height="18" rx="4" fill="#7c4a1e" stroke="#e7c28f" strokeWidth="2" />}
      <path d="M40 104 H372" stroke="#e5e7eb" strokeWidth="2.5" opacity=".85" />
      <rect x="10" y="117" width="40" height="10" rx="5" fill="#e5e7eb" /><rect x="352" y="117" width="40" height="10" rx="5" fill="#e5e7eb" />
      <rect x="24" y="100" width="14" height="9" rx="4" fill="#fde68a" /><rect x="372" y="98" width="10" height="13" rx="3" fill="#f43f5e" />
      {[96, 308].map((x) => (
        <g key={x}>
          <circle cx={x} cy="126" r="33" fill="#121316" /><circle cx={x} cy="126" r="27" fill="#0a0a0c" />
          <circle cx={x} cy="126" r="20" fill="none" stroke="#f3f4f6" strokeWidth="5" />
          <circle cx={x} cy="126" r="11" fill="#cbd5e1" /><circle cx={x} cy="126" r="4" fill="#475569" />
        </g>
      ))}
    </svg>
  );
}
