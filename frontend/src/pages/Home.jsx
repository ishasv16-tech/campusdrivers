import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Navigation, RotateCcw, Star, Users } from "lucide-react";
import CampusMap, { routePoints } from "../components/CampusMap";
import CarArt from "../components/CarArt";
import { Badge } from "../components/UI";
import { ACTIVE, PLACES, fare, place } from "../data";
import { useStore } from "../store";
import { baseOf } from "../trip";

export default function Home() {
  const { user, drivers, rides, availability } = useStore();
  const [trip, setTrip] = useState({ from: "North Dorms", to: "" });
  const [picked, setPicked] = useState(null);
  const approved = drivers.filter((d) => d.approved);
  const live = rides.find((r) => r.studentId === user.id && r.asap && ACTIVE.includes(r.status));
  const query = new URLSearchParams(trip).toString();

  // Tap once for pickup, again for drop-off
  const tap = (name) => setTrip((t) => !t.from || t.to ? { from: name, to: "" } : name === t.from ? t : { ...t, to: name });

  const cars = approved.filter((d) => availability(d) === "Available").map((d) => {
    const p = place(baseOf(d.id));
    return { key: d.id, x: p.x + 40, y: p.y - 12, color: d.paint, label: d.callsign, onClick: () => { setPicked(d.id); document.getElementById(`car-${d.id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); } };
  });

  const select = (key, label, Icon) => (
    <label className="flex flex-1 items-center gap-2 rounded-2xl border border-ink/10 bg-asphalt px-3 focus-within:border-amber">
      <Icon size={17} className="shrink-0 text-amber" />
      <select aria-label={label} value={trip[key]} onChange={(e) => setTrip({ ...trip, [key]: e.target.value })} className="w-full bg-asphalt py-3 text-sm outline-none">
        <option value="">{label}</option>{PLACES.map((p) => <option key={p.name}>{p.name}</option>)}
      </select>
    </label>
  );

  return (
    <div className="space-y-6">
      <div className="rise flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">Hey {user.name.split(" ")[0]}</p><h1 className="title mt-1">Pick your ride</h1></div>
        {live && <Link to="/trip" className="btn btn-teal">Open live trip<ArrowRight size={15} /></Link>}
      </div>

      <section className="panel rise !p-3">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row">
          {select("from", "Choose pickup", Navigation)}{select("to", "Choose drop-off", MapPin)}
          <button className="btn btn-ghost" onClick={() => setTrip({ from: "", to: "" })}><RotateCcw size={15} />Clear</button>
        </div>
        <div className="overflow-x-auto"><CampusMap className="min-w-[620px]" from={trip.from} to={trip.to} onPlace={tap} cars={cars} route={trip.from && trip.to && trip.from !== trip.to ? routePoints(trip.from, trip.to) : null} /></div>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs text-muted">
          <span>Tap the map to set pickup, then drop-off.</span>
          {[["#3f746c", "Dorms"], ["#b4537a", "Frat houses"], ["#c07c25", "Downtown"], ["#2f3e46", "Campus"]].map(([c, t]) => <span key={t} className="flex items-center gap-1"><i className="h-2 w-2 rounded-full" style={{ background: c }} />{t}</span>)}
        </p>
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between"><h2 className="font-display text-3xl">The garage</h2><p className="text-xs text-muted">Swipe to browse →</p></div>
        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pt-2 pb-5">
          {approved.map((d, i) => {
            const status = availability(d);
            return (
              <article key={d.id} id={`car-${d.id}`} className="rise w-[320px] shrink-0 snap-start" style={{ animationDelay: `${i * 90}ms` }}>
                <Link to={`/garage/${d.id}?${query}`} className={`panel lift group block !p-4 ${picked === d.id ? "!border-amber" : ""}`}>
                  <div className="flex items-center justify-between"><span className="font-display text-2xl tracking-wider text-amber">{d.callsign}</span><Badge status={status} /></div>
                  <div className="my-3 overflow-hidden rounded-2xl bg-sand"><CarArt driver={d} className="h-44 w-full transition duration-700 group-hover:scale-110" /></div>
                  <p className="font-sign text-base">{d.car}</p>
                  <div className="mt-2 flex items-center gap-3 text-xs text-muted">
                    <span>{d.name}</span><span className="flex items-center gap-1"><Star size={12} className="fill-amber text-amber" />{d.rating ?? "New"}</span><span className="flex items-center gap-1"><Users size={12} />{d.seats}</span>
                    <span className="ml-auto font-display text-xl text-ink">{trip.from && trip.to && trip.from !== trip.to ? `$${fare(trip.from, trip.to, d, user.vip)}` : `$${d.rate}/mi`}</span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
