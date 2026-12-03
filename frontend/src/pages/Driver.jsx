import { useState } from "react";
import { ArrowUp, ChevronsRight, CornerUpLeft, CornerUpRight, MapPin, Navigation, Power } from "lucide-react";
import CampusMap from "../components/CampusMap";
import { Badge, Toggle } from "../components/UI";
import { ACTIVE, ONGOING, place } from "../data";
import { useStore } from "../store";
import { baseOf, tripState, useNow, whenText } from "../trip";

function Ignition({ onStart }) {
  const [v, setV] = useState(0);
  const release = () => { if (v >= 92) onStart(); setV(0); };
  return (
    <div className="relative mx-auto max-w-md overflow-hidden rounded-full border-4 border-chrome/60 bg-sand shadow-inner">
      <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber/10 to-amber/50" style={{ width: `${v}%` }} />
      <span className="pointer-events-none absolute inset-0 grid place-items-center pl-10 font-display text-2xl tracking-[0.2em] text-muted" style={{ opacity: 1 - v / 70 }}><span className="flex animate-pulse items-center gap-2">Slide to start<ChevronsRight /></span></span>
      <input type="range" min="0" max="100" value={v} aria-label="Slide to start your shift" className="ignition" onChange={(e) => setV(Number(e.target.value))} onPointerUp={release} onKeyUp={(e) => ["ArrowRight", "End", "Enter"].includes(e.key) && v >= 92 && release()} onBlur={() => setV(0)} />
    </div>
  );
}

// Directions derived from the demo map's two-leg route
function directions(route, target) {
  const [a, b, c] = route;
  const compass = (p, q) => q[0] > p[0] ? "east" : q[0] < p[0] ? "west" : q[1] > p[1] ? "south" : "north";
  if (a[0] === b[0] || b[1] === c[1]) return { Icon: ArrowUp, text: `Head ${compass(a, a[0] === b[0] ? c : b)} to ${target}` };
  const right = (b[0] - a[0]) * (c[1] - b[1]) > 0; // screen coordinates
  return { Icon: right ? CornerUpRight : CornerUpLeft, text: `Head ${compass(a, b)}, then turn ${right ? "right" : "left"} to ${target}` };
}

export default function Driver() {
  const { user, rides, byId, patchUser, setStatus, toast } = useStore();
  const now = useNow();
  const mine = rides.filter((r) => r.driverId === user.id && ACTIVE.includes(r.status));
  const current = mine.find((r) => ONGOING.includes(r.status));
  // Scheduled requests show up straight away so the driver can accept or decline them
  const request = mine.filter((r) => r.status === "Pending").sort((a, b) => a.when - b.when)[0];
  const scheduled = mine.filter((r) => !r.asap && r.status !== "Pending" && !ONGOING.includes(r.status));
  const ride = current || (user.online ? request : null);

  if (!user.approved) return <div className="panel text-center"><h1 className="title">Waiting for approval</h1><p className="mt-3 text-muted">Dispatch needs to approve your account before you can drive.</p></div>;

  if (!user.online && !current) return (
    <div className="mx-auto max-w-xl space-y-8 py-8 text-center">
      <div className="rise"><p className="eyebrow">{user.callsign} · {user.car}</p><h1 className="title mt-2">Engine off</h1><p className="mt-2 text-sm text-muted">Start your shift to appear on the campus map.</p></div>
      <div className="float mx-auto grid h-32 w-32 place-items-center rounded-full border-4 border-chrome/40 bg-panel"><Power size={52} className="text-muted" /></div>
      <Ignition onStart={() => patchUser(user.id, { online: true }, "Ignition on. You're live.")} />
    </div>
  );

  let hud = null;
  if (ride) {
    const t = tripState(ride, now);
    const toPickup = ["Pending", "Accepted"].includes(ride.status);
    const target = toPickup ? ride.from : ride.to;
    const route = t.route;
    const step = ride.status === "Arrived" ? { Icon: MapPin, text: `Wait at ${ride.from}` } : directions(route, target);
    const action = { Pending: ["Accept ride", "Accepted"], Accepted: ["Arrived", "Arrived"], Arrived: ["Start ride", "In Progress"], "In Progress": ["Complete ride", "Completed"] }[ride.status];
    const spot = t.position || [place(baseOf(user.id)).x, place(baseOf(user.id)).y];
    hud = (
      <>
        <section className="pop rounded-3xl bg-ink p-5 text-asphalt shadow-xl">
          <div className="flex items-center gap-4"><step.Icon size={56} strokeWidth={3} className="shrink-0 text-[#f2b392]" /><p className="font-sign text-2xl leading-tight text-white md:text-4xl">{step.text}</p></div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-lg"><MapPin size={34} className="fill-[#f2b392] text-ink" /><b>{target}</b><span className="text-asphalt/80">{toPickup ? "Pickup" : "Drop-off"} · {byId(ride.studentId)?.name} · {whenText(ride)}</span><span className="ml-auto rounded-full bg-asphalt"><Badge status={ride.status} /></span></div>
        </section>
        <div className="panel !p-2"><div className="overflow-x-auto"><CampusMap className="min-w-[520px]" from={ride.from} to={ride.to} route={route} cars={[{ key: "me", x: spot[0], y: spot[1], color: "#ad5a40", label: user.callsign }]} /></div></div>
        {ride.songs.length > 0 && <p className="text-sm text-teal">♪ Next request: {ride.songs[0]}</p>}
        {ride.status === "Pending" && <button className="mx-auto block text-sm text-cherry underline" onClick={() => setStatus(ride, "Rejected", "Request declined.")}>Decline request</button>}
        <div className="sticky bottom-3 z-30">
          <button className="btn btn-amber w-full !rounded-3xl !py-6 !font-display !text-4xl" onClick={() => setStatus(ride, action[1], action[1] === "Completed" ? "Ride completed." : null)}>{action[0]}</button>
        </div>
      </>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="eyebrow">Night drive</p><h1 className="font-display text-4xl">{user.callsign}</h1></div>
        <Toggle checked={user.online} label={user.online ? "On shift" : "Off shift"} onChange={(v) => (!v && current ? toast("Finish your current ride first.", false) : patchUser(user.id, { online: v }, v ? "You're live." : "Shift ended."))} />
      </div>
      {hud || (
        <div className="panel py-14 text-center"><Navigation size={54} className="float mx-auto text-teal" /><h2 className="mt-4 font-display text-4xl">Cruising for riders</h2><p className="mt-1 text-sm text-muted">New requests appear here.</p></div>
      )}
      {!current && scheduled.length > 0 && <div className="panel"><h2 className="font-display text-2xl">Scheduled</h2>{scheduled.map((r) => <p key={r.id} className="mt-2 text-sm text-muted">{whenText(r)} · {r.from} → {r.to}</p>)}</div>}
    </div>
  );
}
