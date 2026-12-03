import { useSearchParams } from "react-router-dom";
import CampusMap from "../components/CampusMap";
import { Brand } from "../components/Layout";
import { Badge, Empty, Gauge } from "../components/UI";
import { PLACES } from "../data";
import { useStore } from "../store";
import { tripState, useNow } from "../trip";

const valid = (t) => t && [t.from, t.to].every((n) => PLACES.some((p) => p.name === n)) && [t.id, t.driverId, t.status, t.callsign, t.name, t.car].every((v) => typeof v === "string") && typeof t.statusAt === "number";

export default function Share() {
  const [params] = useSearchParams();
  const { rides } = useStore();
  const now = useNow();
  let snap = null;
  try { snap = JSON.parse(params.get("trip")); } catch { /* bad link */ }
  if (!valid(snap)) return <div className="mx-auto max-w-md p-6"><Empty title="Trip link not valid" /></div>;
  const live = rides.find((r) => r.id === snap.id);
  const ride = live || snap;
  const t = tripState(ride, now);
  return (
    <main className="mx-auto max-w-4xl space-y-5 p-4 md:p-8">
      <Brand />
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="title">Following a friend</h1><Badge status={ride.status} /></div>
      <p className="text-sm text-muted">{snap.name} “{snap.callsign}” · {snap.car} · {ride.from} → {ride.to}</p>
      <div className="panel !p-3"><div className="overflow-x-auto"><CampusMap className="min-w-[560px]" from={ride.from} to={ride.to} route={t.route} cars={t.position ? [{ key: "c", x: t.position[0], y: t.position[1], color: "#ad5a40", label: snap.callsign }] : []} /></div></div>
      <div className="panel flex flex-col items-center"><Gauge value={t.value} big={`${Math.round(t.value * 100)}%`} small="TRIP PROGRESS" /><p className="mt-2 text-xs text-muted">{live ? "Updating from this browser. Position is simulated." : "Snapshot from when the link was shared. It will not update here."}</p></div>
    </main>
  );
}
