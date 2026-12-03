import { useState } from "react";
import { ArrowRight, Star } from "lucide-react";
import { Badge, Empty, Stars } from "../components/UI";
import { miles } from "../data";
import { useStore } from "../store";

const FILTERS = { All: () => true, Completed: (r) => r.status === "Completed", Cancelled: (r) => ["Cancelled", "Rejected"].includes(r.status) };
const PAST = ["Completed", "Cancelled", "Rejected"];

export default function PastDrives() {
  const { user, rides, byId } = useStore();
  const [filter, setFilter] = useState("All");
  const past = rides.filter((r) => r.driverId === user.id && PAST.includes(r.status)).sort((a, b) => b.when - a.when);
  const done = past.filter(FILTERS.Completed);
  const rated = done.filter((r) => r.rating);
  const shown = past.filter(FILTERS[filter]);
  const stats = [
    ["Drives completed", done.length],
    ["Fares total", `$${done.reduce((s, r) => s + Number(r.fare), 0).toFixed(2)}`],
    ["Map miles", done.reduce((s, r) => s + miles(r.from, r.to), 0).toFixed(1)],
    ["Avg. of listed ratings", rated.length ? (rated.reduce((s, r) => s + r.rating, 0) / rated.length).toFixed(1) : "—"],
  ];
  const date = (t) => new Date(t).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  return (
    <div className="space-y-5">
      <div className="rise"><p className="eyebrow">{user.callsign} · logbook</p><h1 className="title mt-1">Past drives</h1></div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value], i) => <div key={label} className="rise" style={{ animationDelay: `${i * 70}ms` }}><div className="panel lift h-full"><p className="text-xs text-muted">{label}</p><p className="mt-1 font-display text-4xl text-amber">{value}</p></div></div>)}
      </div>
      <div className="flex flex-wrap gap-2">{Object.keys(FILTERS).map((f) => <button key={f} onClick={() => setFilter(f)} className={`btn ${filter === f ? "btn-amber" : "btn-ghost"}`}>{f} ({past.filter(FILTERS[f]).length})</button>)}</div>
      {!shown.length && <Empty title="No drives here yet" />}
      <ul key={filter} className="space-y-3">
        {shown.map((r, i) => (
          <li key={r.id} data-testid="past-drive" className="rise" style={{ animationDelay: `${Math.min(i, 8) * 55}ms` }}>
            <div className="panel lift flex flex-wrap items-center gap-4">
              <div className="min-w-[14rem] flex-1">
                <p className="text-xs text-muted">{date(r.when)} · {byId(r.studentId)?.name || "Former rider"}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 font-semibold">{r.from}<ArrowRight size={15} className="text-teal" />{r.to}</p>
              </div>
              {r.status === "Completed" && (r.rating ? <Stars value={r.rating} /> : <span className="flex items-center gap-1 text-xs text-muted"><Star size={13} />Not rated yet</span>)}
              <Badge status={r.status} />
              <span className="w-20 text-right font-display text-2xl">{r.status === "Completed" ? `$${r.fare}` : "—"}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
