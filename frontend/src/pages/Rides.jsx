import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Badge, Empty, Stars } from "../components/UI";
import { ACTIVE } from "../data";
import { useStore } from "../store";
import { whenText } from "../trip";

const TABS = { Upcoming: (r) => ACTIVE.includes(r.status), Completed: (r) => r.status === "Completed", Cancelled: (r) => ["Cancelled", "Rejected"].includes(r.status) };

export default function Rides() {
  const { user, rides, byId, setStatus, patchRide } = useStore();
  const [tab, setTab] = useState("Upcoming");
  const mine = rides.filter((r) => r.studentId === user.id);
  const shown = mine.filter(TABS[tab]);
  return (
    <div className="space-y-5">
      <h1 className="title rise">My rides</h1>
      <div className="flex flex-wrap gap-2">{Object.keys(TABS).map((k) => <button key={k} onClick={() => setTab(k)} className={`btn ${tab === k ? "btn-amber" : "btn-ghost"}`}>{k} ({mine.filter(TABS[k]).length})</button>)}</div>
      {!shown.length && <Empty title={`No ${tab.toLowerCase()} rides`}><Link to="/" className="btn btn-amber">Pick a ride</Link></Empty>}
      <div key={tab} className="grid gap-4 md:grid-cols-2">
        {shown.map((r, i) => {
          const d = byId(r.driverId);
          return (
            <article key={r.id} className="rise" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}>
              <div className="panel lift h-full">
                <div className="flex items-center justify-between"><span className="font-display text-2xl text-amber">{d?.callsign}</span><Badge status={r.status} /></div>
                <p className="mt-2 flex flex-wrap items-center gap-2 font-semibold">{r.from}<ArrowRight size={15} className="text-teal" />{r.to}</p>
                <p className="mt-1 text-sm text-muted">{whenText(r)} · {d?.car} · ${r.fare}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {["Pending", "Accepted"].includes(r.status) && <button className="btn btn-danger" onClick={() => setStatus(r, "Cancelled", "Ride cancelled.")}>Cancel</button>}
                  {r.status === "Completed" && <><span className="text-sm text-muted">{r.rating ? "Your rating" : "Rate your driver"}</span><Stars value={r.rating} onRate={r.rating ? undefined : (n) => patchRide(r.id, { rating: n }, "Thanks for rating!")} /></>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
