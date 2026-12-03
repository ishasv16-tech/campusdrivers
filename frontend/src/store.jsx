import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Radio, TriangleAlert } from "lucide-react";
import { ACTIVE, ONGOING, fare, seed } from "./data";

// DEMO ONLY: everything lives in this browser. There is no real verification or security.
const KEY = "campus-cruiser-v3";
const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const read = (store, key) => { try { return JSON.parse(window[store].getItem(key)); } catch { return null; } };
const write = (store, key, v) => { try { window[store].setItem(key, JSON.stringify(v)); } catch { /* storage blocked */ } };
const load = () => { const s = read("localStorage", KEY); return s?.users && s?.rides ? s : seed(); };
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function StoreProvider({ children }) {
  const [data, setData] = useState(load);
  const [userId, setUserId] = useState(() => read("sessionStorage", KEY)); // one login per tab
  const [toasts, setToasts] = useState([]);
  const ref = useRef(data);
  const user = data.users.find((u) => u.id === userId) || null;

  useEffect(() => {
    const sync = (e) => { if (e.key === KEY) { ref.current = load(); setData(ref.current); } };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => { write("sessionStorage", KEY, userId); }, [userId]);

  const save = (next) => { ref.current = next; setData(next); write("localStorage", KEY, next); };
  const toast = (message, ok = true) => {
    const id = uid("t");
    setToasts((t) => [...t.slice(-2), { id, message, ok }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  };

  const findByEmail = (email) => ref.current.users.find((u) => u.email === email.trim().toLowerCase());
  const signIn = (id) => setUserId(id);
  const signOut = () => setUserId(null);
  const addUser = (fields) => {
    const u = { ...fields, id: uid("u"), email: fields.email.trim().toLowerCase() };
    save({ ...ref.current, users: [...ref.current.users, u] });
    return u;
  };

  const isBusy = (driverId, rides = ref.current.rides) => rides.some((r) => r.driverId === driverId && ONGOING.includes(r.status));
  const availability = (d) => !d.approved ? "Not approved" : !d.online ? "Off shift" : isBusy(d.id, data.rides) ? "On a ride" : "Available";

  // Returns an error message, or null when the ride was booked
  const book = ({ driverId, from, to, asap, date, time }) => {
    const { users, rides } = ref.current;
    const d = users.find((u) => u.id === driverId);
    const me = users.find((u) => u.id === userId);
    if (me?.role !== "student") return "Sign in as a student to book.";
    if (!d?.approved) return "This driver is not available.";
    if (!from || !to) return "Choose a pickup and a drop-off.";
    if (from === to) return "Pickup and drop-off must be different.";
    const when = asap ? Date.now() : new Date(`${date}T${time}`).getTime();
    if (!asap && !(when > Date.now())) return "Choose a future date and time.";
    if (asap && (!d.online || isBusy(d.id))) return `${d.name} can't take a ride right now. Schedule one instead.`;
    if (asap && rides.some((r) => r.studentId === userId && r.asap && ACTIVE.includes(r.status))) return "You already have a ride in progress.";
    if (rides.some((r) => r.driverId === driverId && ACTIVE.includes(r.status) && Math.abs(r.when - when) < 30 * 60000)) return `${d.name} has another ride within 30 minutes of then.`;
    const ride = { id: uid("r"), studentId: userId, driverId, from, to, asap, when, status: "Pending", statusAt: Date.now(), rating: 0, fare: fare(from, to, d, me.vip), songs: [] };
    save({ ...ref.current, rides: [ride, ...rides] });
    toast(`Request sent to ${d.name}.`);
    return null;
  };

  const patchRide = (id, changes, message) => {
    save({ ...ref.current, rides: ref.current.rides.map((r) => (r.id === id ? { ...r, ...changes } : r)) });
    if (message) toast(message);
  };
  const setStatus = (ride, status, message) => {
    if (ONGOING.includes(status) && ref.current.rides.some((r) => r.id !== ride.id && r.driverId === ride.driverId && ONGOING.includes(r.status))) {
      return toast("Finish your current ride first.", false);
    }
    patchRide(ride.id, { status, statusAt: Date.now() }, message);
  };
  const patchUser = (id, changes, message) => {
    const users = ref.current.users.map((u) => (u.id === id ? { ...u, ...changes } : u));
    const rides = changes.approved === false
      ? ref.current.rides.map((r) => (r.driverId === id && ACTIVE.includes(r.status) ? { ...r, status: "Cancelled" } : r))
      : ref.current.rides;
    save({ users, rides });
    if (message) toast(message);
  };
  const removeStudent = (id) => { save({ users: ref.current.users.filter((u) => u.id !== id), rides: ref.current.rides.filter((r) => r.studentId !== id) }); toast("Student removed."); };
  const reset = () => { save(seed()); setUserId(null); toast("Demo data reset."); };

  const drivers = data.users.filter((u) => u.role === "driver");
  const byId = (id) => data.users.find((u) => u.id === id);

  return (
    <Ctx.Provider value={{ ...data, user, drivers, byId, availability, findByEmail, signIn, signOut, addUser, book, patchRide, setStatus, patchUser, removeStudent, reset, toast }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed top-4 right-4 z-[80] flex max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="pop flex items-center gap-3 rounded-2xl border border-white/15 bg-raised px-4 py-3 text-sm shadow-2xl">
            {t.ok ? <Radio size={17} className="text-teal" /> : <TriangleAlert size={17} className="text-cherry" />}{t.message}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
