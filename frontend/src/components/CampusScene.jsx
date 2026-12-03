// Original campus illustration. To use your own photo, save it as public/campus.jpg
import { useState } from "react";

const Windows = ({ x, y, cols, rows, gap = 38, row = 52 }) =>
  Array.from({ length: cols * rows }, (_, i) => {
    const wx = x + (i % cols) * gap, wy = y + Math.floor(i / cols) * row;
    return <g key={i}><path d={`M${wx} ${wy + 34}V${wy + 9}a9 9 0 0 1 18 0V${wy + 34}Z`} fill={i % 3 ? "#a9ccd3" : "#fbdc9a"} stroke="#fff6e8" strokeWidth="3" /><path d={`M${wx + 9} ${wy + 1}v33M${wx} ${wy + 17}h18`} stroke="#fff6e8" strokeWidth="1.5" /></g>;
  });

const Tree = ({ x, y, s = 1, color = "#6f9a74" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-6 0 L-3 -55 H3 L6 0Z" fill="#7a5844" />
    <circle cx="-24" cy="-62" r="28" fill={color} /><circle cx="24" cy="-64" r="30" fill={color} /><circle cx="0" cy="-92" r="36" fill={color} />
    <circle cx="-8" cy="-98" r="20" fill="#fff" opacity=".12" />
  </g>
);

const Student = ({ x, y, shirt, bag }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-5 0 L-3 -24 H3 L7 0" fill="none" stroke="#33444d" strokeWidth="5" strokeLinecap="round" />
    <rect x="-9" y="-50" width="18" height="28" rx="8" fill={shirt} /><rect x="-16" y="-47" width="9" height="19" rx="4" fill={bag} />
    <circle cy="-60" r="9" fill="#c98f6b" /><path d="M-9 -62 a9 9 0 0 1 18 -2 q-8 -4 -18 2Z" fill="#4a342b" />
  </g>
);

export default function CampusScene({ className = "" }) {
  const [useDrawing, setUseDrawing] = useState(false);
  if (!useDrawing) return <img src="/campus.jpg" alt="" onError={() => setUseDrawing(true)} className={`object-cover ${className}`} />;
  return (
    <svg viewBox="0 0 800 640" preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label="Illustration of a university campus with a vintage convertible">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfdce2" /><stop offset=".65" stopColor="#f6e6d3" /><stop offset="1" stopColor="#f6cdb0" /></linearGradient></defs>
      <rect width="800" height="640" fill="url(#sky)" />
      <circle cx="665" cy="130" r="44" fill="#ffe7b3" />
      <g fill="#fff" opacity=".75" className="float"><path d="M70 150h120a22 22 0 0 0-26-30 34 34 0 0 0-62-4 25 25 0 0 0-32 34Z" /><path d="M500 80h90a18 18 0 0 0-22-22 27 27 0 0 0-48-2 18 18 0 0 0-20 24Z" /></g>
      <path d="M0 400 Q160 300 330 380 T800 350 V480 H0Z" fill="#b8cdb4" />

      {/* Side halls */}
      {[40, 550].map((x) => (
        <g key={x}>
          <path d={`M${x - 10} 322 L${x + 105} 278 L${x + 220} 322Z`} fill="#6d5753" />
          <rect x={x} y="320" width="210" height="150" fill="#bd7560" />
          <rect x={x} y="320" width="210" height="9" fill="#f4e6d2" />
          <Windows x={x + 17} y={346} cols={5} rows={2} />
        </g>
      ))}

      {/* Main hall and clock tower */}
      <rect x="360" y="150" width="80" height="150" fill="#b76c57" />
      <path d="M350 152 L400 82 L450 152Z" fill="#4f6a70" /><path d="M400 82V58" stroke="#4f6a70" strokeWidth="4" /><path d="M400 58h24l-7 7 7 7h-24Z" fill="#ad5a40" />
      <circle cx="400" cy="195" r="25" fill="#fff8ea" stroke="#e5cfae" strokeWidth="5" /><path d="M400 195V178M400 195l13 8" stroke="#2f3e46" strokeWidth="3" strokeLinecap="round" />
      <rect x="260" y="290" width="280" height="180" fill="#c98169" />
      <path d="M270 292 L400 228 L530 292Z" fill="#f4e6d2" stroke="#d9c2a2" strokeWidth="4" />
      <text x="400" y="278" textAnchor="middle" fontSize="19" letterSpacing="3" fill="#7c4b3d" style={{ fontFamily: "var(--font-display)" }}>BELROSE UNIVERSITY</text>
      <rect x="270" y="296" width="260" height="14" fill="#f4e6d2" />
      <rect x="300" y="310" width="200" height="150" fill="#8f5546" />
      <path d="M377 460v-62a23 23 0 0 1 46 0v62Z" fill="#4f3b35" stroke="#f4e6d2" strokeWidth="5" />
      {[308, 342, 450, 484].map((x) => <g key={x} fill="#fbf1df"><rect x={x - 3} y="310" width="14" height="150" /><rect x={x - 8} y="310" width="24" height="8" /><rect x={x - 8} y="452" width="24" height="8" /></g>)}
      <rect x="262" y="460" width="276" height="10" fill="#e6d5ba" /><rect x="248" y="470" width="304" height="10" fill="#d8c4a5" />

      {/* Lawn and walkway */}
      <path d="M0 465 Q400 440 800 465 V640 H0Z" fill="#96b78c" />
      <path d="M372 480 H428 L520 566 H280Z" fill="#ead9bd" />
      <Tree x={45} y={500} s={1.25} /><Tree x={245} y={492} s={0.85} color="#82a979" /><Tree x={562} y={492} s={0.85} color="#d09a63" /><Tree x={758} y={505} s={1.3} color="#c7825b" />
      {[190, 610].map((x) => <g key={x}><path d={`M${x} 535V438`} stroke="#3d4f55" strokeWidth="5" /><circle cx={x} cy="430" r="11" fill="#ffe3a3" stroke="#3d4f55" strokeWidth="3" /></g>)}
      <Student x={318} y={530} shirt="#4f8a83" bag="#ad5a40" /><Student x={345} y={533} shirt="#e0b05c" bag="#4d5a72" /><Student x={500} y={522} shirt="#b4667a" bag="#3d4f55" />

      {/* Road */}
      <rect y="562" width="800" height="78" fill="#6f777b" /><rect y="556" width="800" height="9" fill="#e6d9c4" />
      <path d="M0 618H800" stroke="#fff4dc" strokeWidth="4" strokeDasharray="30 24" />

      {/* Teal vintage convertible */}
      <g transform="translate(230 462) scale(.85)">
        <ellipse cx="202" cy="153" rx="188" ry="9" fill="#2f3e46" opacity=".35" />
        <path d="M196 90q4-28 21-26q13 3 10 26ZM242 88q4-25 20-23q12 3 10 23Z" fill="#8a4a35" />
        <path d="M20 116Q22 94 54 90L140 86Q190 94 262 86Q300 78 352 86Q386 92 384 114L380 128H24Z" fill="#4aa39a" />
        <path d="M138 86L168 54H178L158 86Z" fill="#cfe6ea" stroke="#fffaf0" strokeWidth="4" />
        <path d="M40 105H372" stroke="#fffaf0" strokeWidth="3" />
        <path d="M10 122H52M350 122H394" stroke="#e8ecee" strokeWidth="10" strokeLinecap="round" />
        <circle cx="31" cy="104" r="6" fill="#ffe3a3" /><rect x="373" y="97" width="9" height="14" rx="3" fill="#b23a48" />
        {[96, 308].map((x) => <g key={x}><circle cx={x} cy="128" r="31" fill="#2b3338" /><circle cx={x} cy="128" r="19" fill="none" stroke="#fffaf0" strokeWidth="6" /><circle cx={x} cy="128" r="10" fill="#cbd5da" /></g>)}
      </g>
    </svg>
  );
}
