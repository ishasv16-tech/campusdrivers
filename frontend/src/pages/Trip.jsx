import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, Music2, Phone, Share2, Ticket } from "lucide-react";
import CampusMap from "../components/CampusMap";
import CarArt from "../components/CarArt";
import { Badge, Empty, Gauge, Modal } from "../components/UI";
import { ACTIVE, ONGOING } from "../data";
import { useStore } from "../store";
import { shareLink, tripState, useNow, whenText } from "../trip";

export default function Trip() {
  const { user, rides, byId, patchRide, setStatus, book, toast } = useStore();
  const now = useNow();
  const [song, setSong] = useState("");
  const [link, setLink] = useState("");
  const [back, setBack] = useState("01:00");
  const [error, setError] = useState("");
  // Ongoing rides first, then ASAP requests, then the next scheduled one
  const rank = (r) => (ONGOING.includes(r.status) ? 0 : r.asap ? 1 : 2);
  const ride = rides.filter((r) => r.studentId === user.id && ACTIVE.includes(r.status)).sort((a, b) => rank(a) - rank(b) || a.when - b.when)[0];
  if (!ride) return <Empty title="No trip on the road"><p className="text-sm text-muted">Finished trips are under My rides.</p><div className="flex gap-2"><Link to="/" className="btn btn-amber">Pick a ride</Link><Link to="/rides" className="btn btn-ghost">My rides</Link></div></Empty>;
  const d = byId(ride.driverId);
  const t = tripState(ride, now);

  const share = async () => {
    const url = shareLink(ride, d);
    try {
      if (navigator.share) await navigator.share({ title: "Follow my ride", url });
      else { await navigator.clipboard.writeText(url); toast("Trip link copied."); }
    } catch (e) { if (e?.name === "AbortError") return; }
    setLink(url);
  };
  const queue = (e) => {
    e.preventDefault();
    if (!song.trim()) return;
    patchRide(ride.id, { songs: [...ride.songs, song.trim()] }, "Added to the aux queue.");
    setSong("");
  };
  const scheduleReturn = (e) => {
    e.preventDefault();
    const [h, m] = back.split(":").map(Number);
    const base = new Date(Math.max(Date.now(), ride.when));
    const at = new Date(base); at.setHours(h, m, 0, 0);
    if (at <= base) at.setDate(at.getDate() + 1);
    const pad = (n) => String(n).padStart(2, "0");
    const problem = book({ driverId: d.id, from: ride.to, to: ride.from, asap: false, date: `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`, time: back });
    setError(problem || "");
  };

  return (
    <div className="space-y-5">
      <div className="rise flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">{whenText(ride)}</p><h1 className="title mt-1">{t.text}</h1></div><Badge status={ride.status} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <section className="panel rise !p-3">
            <div className="overflow-x-auto"><CampusMap className="min-w-[560px]" from={ride.from} to={ride.to} route={t.route} cars={t.position ? [{ key: d.id, x: t.position[0], y: t.position[1], color: d.paint, label: d.callsign }] : []} /></div>
            <p className="mt-2 px-1 text-xs text-muted">Car position is simulated, not GPS.</p>
          </section>
          <section className="panel rise flex flex-wrap items-center gap-5">
            <CarArt driver={d} className="h-28 w-48" />
            <div className="flex-1"><p className="font-display text-3xl text-amber">{d.callsign}</p><p className="font-sign">{d.car}</p><p className="text-sm text-muted">{d.name} · {ride.from} → {ride.to} · ${ride.fare}</p></div>
            {["Pending", "Accepted"].includes(ride.status) && <button className="btn btn-danger" onClick={() => setStatus(ride, "Cancelled", "Ride cancelled.")}>Cancel ride</button>}
          </section>
        </div>

        <div className="space-y-5">
          <section className="panel rise flex flex-col items-center">
            <Gauge value={t.value} big={`${Math.round(t.value * 100)}%`} small="TRIP PROGRESS" />
            <button onClick={share} className="btn btn-amber mt-4 w-full !py-3"><Share2 size={16} />Share trip with friends</button>
            <a href={`tel:${user.contact.phone}`} className="btn btn-danger mt-2 w-full"><Phone size={15} />Call {user.contact.name}</a>
          </section>

          <section className={`rise rounded-3xl p-0.5 ${user.vip ? "holo" : "bg-ink/10"}`}>
            <div className="flex items-center gap-3 rounded-[22px] bg-panel p-4">
              <Ticket className="shrink-0 text-amber" />
              <div className="flex-1"><p className="font-display text-2xl">{user.vip ? "VIP Party Pass active" : "Party Pass"}</p><p className="text-xs text-muted">{user.vip ? "15% off new bookings (demo)" : "Unlock party-night perks"}</p></div>
              <Link to="/pass" className="btn btn-ghost !px-4">View</Link>
            </div>
          </section>

          <section className="panel rise">
            <h2 className="flex items-center gap-2 font-display text-2xl"><Music2 size={19} className="text-teal" />Aux queue
              <span aria-hidden className="ml-auto flex h-5 items-end gap-1">{[0, 1, 2, 3].map((i) => <i key={i} className="eq w-1 rounded bg-teal" style={{ animationDelay: `${i * 0.17}s` }} />)}</span></h2>
            <p className="mt-1 text-xs text-muted">#{d.playlist.replaceAll(" ", "")} · Demo list, not connected to Spotify</p>
            <form onSubmit={queue} className="mt-3 flex gap-2"><input aria-label="Song request" placeholder="Song and artist" maxLength={60} value={song} onChange={(e) => setSong(e.target.value)} className="field" /><button className="btn btn-teal">Add</button></form>
            <ol className="mt-3 space-y-2">{ride.songs.map((s, i) => <li key={i} className="rise flex gap-3 rounded-xl bg-asphalt px-3 py-2 text-sm"><b className="text-teal">{i + 1}</b>{s}</li>)}</ol>
          </section>

          <form onSubmit={scheduleReturn} className="panel rise">
            <h2 className="flex items-center gap-2 font-display text-2xl"><CalendarClock size={19} className="text-amber" />Late-night return</h2>
            <p className="mt-1 text-xs text-muted">{ride.to} → {ride.from} with {d.name}</p>
            <div className="mt-3 flex gap-2"><input aria-label="Return time" type="time" required value={back} onChange={(e) => { setBack(e.target.value); setError(""); }} className="field" /><button className="btn btn-ghost">Schedule</button></div>
            {error && <p role="alert" className="shake mt-2 text-sm text-cherry">{error}</p>}
          </form>
        </div>
      </div>

      {link && (
        <Modal title="Share this trip" onClose={() => setLink("")}>
          <input readOnly aria-label="Trip link" value={link} onFocus={(e) => e.target.select()} className="field" />
          <p className="mt-3 text-xs text-muted">This demo link works while the app is running on this computer. It updates live in the same browser. A deployed backend is needed for live tracking on a friend's phone.</p>
          <a href={link} target="_blank" rel="noreferrer" className="btn btn-amber mt-4 w-full">Preview friend view</a>
        </Modal>
      )}
    </div>
  );
}
