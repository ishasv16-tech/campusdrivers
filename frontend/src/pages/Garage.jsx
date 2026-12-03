import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Music2, Star, Users } from "lucide-react";
import CarArt, { creditUrl } from "../components/CarArt";
import { Badge, Empty, Gauge, Toggle } from "../components/UI";
import { PLACES, fare, localDate } from "../data";
import { useStore } from "../store";

export default function Garage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { user, byId, availability, book } = useStore();
  const navigate = useNavigate();
  const d = byId(id);
  const status = d?.role === "driver" ? availability(d) : "";
  const [form, setForm] = useState(() => ({ from: params.get("from") || "", to: params.get("to") || "", asap: status === "Available", date: localDate(1), time: "22:00" }));
  const [error, setError] = useState({ text: "", n: 0 });
  if (!d || d.role !== "driver" || !d.approved) return <Empty title="Car not found"><Link to="/" className="btn btn-amber">Back to map</Link></Empty>;
  const set = (c) => { setForm((f) => ({ ...f, ...c })); setError({ text: "", n: 0 }); };

  const submit = (e) => {
    e.preventDefault();
    const problem = book({ driverId: d.id, ...form });
    if (problem) return setError((x) => ({ text: problem, n: x.n + 1 }));
    navigate(form.asap ? "/trip" : "/rides");
  };
  const where = (k, label) => (
    <div><label className="label" htmlFor={k}>{label}</label><select id={k} required className="field" value={form[k]} onChange={(e) => set({ [k]: e.target.value })}><option value="">Select</option>{PLACES.map((p) => <option key={p.name}>{p.name}</option>)}</select></div>
  );
  const price = form.from && form.to && form.from !== form.to ? fare(form.from, form.to, d, user.vip) : null;
  const hp = parseInt(d.power, 10) || 0;

  return (
    <div className="space-y-5">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted transition hover:-translate-x-1 hover:text-amber"><ArrowLeft size={16} />Back to map</Link>
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-5">
          <section className="panel rise overflow-hidden !p-0">
            <div className="relative bg-[radial-gradient(ellipse_at_50%_100%,rgb(173_90_64/0.12),transparent_70%)] px-5 pt-5">
              <div className="flex items-center justify-between"><p className="neon font-display text-5xl text-amber">{d.callsign}</p><Badge status={status} /></div>
              <div className="my-4 overflow-hidden rounded-2xl"><CarArt driver={d} className="h-64 w-full transition duration-700 hover:scale-105 md:h-80" /></div>
              {d.file && <p className="pb-2 text-right text-[11px] text-muted"><a className="underline hover:text-amber" href={creditUrl(d.file)} target="_blank" rel="noreferrer">Default photo source, author and licence (Wikimedia Commons)</a></p>}
            </div>
            <div className="stripe" />
            <div className="p-5">
              <h1 className="title">{d.car}</h1>
              <div className="mt-3 flex flex-wrap gap-2"><span className="chip"><Users size={13} />{d.seats} seats</span><span className="chip">{d.engine}</span><span className="chip">{d.gearbox}</span><span className="chip">{d.trips} trips</span></div>
              <div className="mt-5 flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-chrome font-display text-2xl" style={{ background: d.paint }}>{d.name[0]}</span>
                <div><p className="font-semibold">{d.name}</p><p className="flex items-center gap-1 text-sm text-muted"><Star size={13} className="fill-amber text-amber" />{d.rating ?? "New"} driver rating</p></div>
              </div>
              <p className="mt-3 text-sm text-muted">{d.bio}</p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-teal/40 bg-teal/10 px-4 py-2 text-sm text-teal"><Music2 size={15} />#{d.playlist.replaceAll(" ", "")}</span>
              <p className="mt-4 text-[11px] text-muted">Specs are sample data. Photos show a similar car, not this driver's own.</p>
            </div>
          </section>
          <section className="panel rise flex flex-wrap justify-center gap-4">
            <Gauge value={hp / 400} big={hp || "—"} small="HORSEPOWER" className="w-40" />
            <Gauge value={(d.rating ?? 0) / 5} big={d.rating ?? "NEW"} small="RATING" className="w-40" />
          </section>
        </div>

        <form onSubmit={submit} className="panel rise h-fit space-y-4 lg:sticky lg:top-6">
          <h2 className="font-display text-3xl">Book {d.name}</h2>
          {where("from", "Pickup")}{where("to", "Drop-off")}
          <Toggle checked={!form.asap} onChange={(v) => set({ asap: !v })} label="Schedule for later (late-night return)" />
          {!form.asap && (
            <div className="rise grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor="date">Date</label><input id="date" type="date" required min={localDate()} value={form.date} onChange={(e) => set({ date: e.target.value })} className="field" /></div>
              <div><label className="label" htmlFor="time">Time</label><input id="time" type="time" required value={form.time} onChange={(e) => set({ time: e.target.value })} className="field" /></div>
            </div>
          )}
          {form.asap && status !== "Available" && <p className="text-xs text-amber">{d.name} isn't available right now. Switch on scheduling to book later.</p>}
          <div className="flex items-end justify-between rounded-2xl bg-asphalt p-4"><span className="text-xs text-muted">Estimated fare{user.vip && " (VIP 15% off)"}<br />Demo only, no payment</span><span key={price} className="pop font-display text-4xl text-amber">{price ? `$${price}` : "$—"}</span></div>
          {error.text && <p key={error.n} role="alert" className="shake text-sm text-cherry">{error.text}</p>}
          <button className="btn btn-amber w-full !py-3.5 !text-base">{form.asap ? "Request this ride" : "Schedule this ride"}</button>
        </form>
      </div>
    </div>
  );
}
