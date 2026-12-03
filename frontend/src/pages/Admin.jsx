import { useState } from "react";
import { Badge, Empty, Gauge, Modal } from "../components/UI";
import { ACTIVE } from "../data";
import { useStore } from "../store";
import { whenText } from "../trip";

export default function Admin() {
  const { users, rides, drivers, byId, availability, patchUser, setStatus, removeStudent, reset } = useStore();
  const [tab, setTab] = useState("Drivers");
  const [confirm, setConfirm] = useState(null);
  const students = users.filter((u) => u.role === "student");
  const share = (n, total) => (total ? n / total : 0);
  const active = rides.filter((r) => ACTIVE.includes(r.status)).length;
  const done = rides.filter((r) => r.status === "Completed").length;
  const ready = drivers.filter((d) => availability(d) === "Available").length;
  const row = (key, title, sub, extra) => (
    <li key={key} className="flex flex-wrap items-center gap-3 rounded-2xl border border-transparent bg-asphalt p-4 transition hover:translate-x-1 hover:border-amber/40">
      <div className="min-w-0 flex-1"><p className="font-semibold">{title}</p><p className="text-xs break-words text-muted">{sub}</p></div>{extra}
    </li>
  );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">{students.length} students · {drivers.length} drivers · {rides.length} rides</p><h1 className="title mt-1">Dispatch</h1></div><button className="btn btn-ghost" onClick={() => setConfirm({ text: "Reset all demo data? You will be signed out.", run: reset })}>Reset demo</button></div>
      <div className="panel rise flex flex-wrap justify-around gap-4">
        <Gauge className="w-44" value={share(ready, drivers.length)} big={ready} small="DRIVERS AVAILABLE" />
        <Gauge className="w-44" value={share(active, rides.length)} big={active} small="ACTIVE RIDES" />
        <Gauge className="w-44" value={share(done, rides.length)} big={done} small="COMPLETED" />
      </div>
      <div className="flex flex-wrap gap-2">{["Drivers", "Students", "Bookings"].map((t) => <button key={t} onClick={() => setTab(t)} className={`btn ${tab === t ? "btn-amber" : "btn-ghost"}`}>{t}</button>)}</div>
      <ul key={tab} className="fade space-y-3">
        {tab === "Drivers" && drivers.map((d) => row(d.id, `${d.name} · ${d.callsign}`, `${d.car} · ${d.email}`, <><Badge status={availability(d)} />
          <button className={`btn ${d.approved ? "btn-danger" : "btn-amber"}`} onClick={() => d.approved ? setConfirm({ text: `Suspend ${d.name}? Their active rides will be cancelled.`, run: () => patchUser(d.id, { approved: false, online: false }, "Driver suspended.") }) : patchUser(d.id, { approved: true }, "Driver approved.")}>{d.approved ? "Suspend" : "Approve"}</button></>))}
        {tab === "Students" && students.map((s) => row(s.id, s.name, s.email, <button className="btn btn-danger" onClick={() => setConfirm({ text: `Remove ${s.name} and their rides?`, run: () => removeStudent(s.id) })}>Remove</button>))}
        {tab === "Bookings" && rides.map((r) => row(r.id, `${r.from} → ${r.to}`, `${byId(r.studentId)?.name} with ${byId(r.driverId)?.name} · ${whenText(r)} · $${r.fare}`, <><Badge status={r.status} />{ACTIVE.includes(r.status) && <button className="btn btn-danger" onClick={() => setStatus(r, "Cancelled", "Ride cancelled.")}>Cancel</button>}</>))}
      </ul>
      {((tab === "Students" && !students.length) || (tab === "Bookings" && !rides.length)) && <Empty title="Nothing here yet" />}
      {confirm && <Modal title="Are you sure?" onClose={() => setConfirm(null)}><p className="text-sm text-muted">{confirm.text}</p><div className="mt-5 flex justify-end gap-2"><button className="btn btn-ghost" onClick={() => setConfirm(null)}>Keep</button><button className="btn btn-danger" onClick={() => { confirm.run(); setConfirm(null); }}>Confirm</button></div></Modal>}
    </div>
  );
}
