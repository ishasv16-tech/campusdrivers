import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Check } from "lucide-react";
import { homeFor } from "../App";
import AuthShell, { PasswordField } from "../components/AuthShell";
import { registerRemote } from "../auth";
import { useStore } from "../store";

export default function Signup() {
  const { user, findByEmail, signIn, addUser } = useStore();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", role: "student", car: "", seats: 4 });
  const [error, setError] = useState({ text: "", n: 0 });
  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const fail = (text) => setError((e) => ({ text, n: e.n + 1 }));
  const bind = (k) => ({ id: k, value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }), className: "field", required: true });

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.edu$/i.test(form.email.trim())) return fail("Use a college email address that ends in .edu");
    if (!form.name.trim()) return fail("Enter your name.");
    if (form.password.length < 6) return fail("Password needs at least 6 characters.");
    if (form.password !== form.confirm) return fail("Passwords don't match.");

    const base = { email: form.email.trim(), password: form.password, name: form.name.trim(), role: form.role };
    const saved = await registerRemote({ name: base.name, email: base.email, password: base.password, role: base.role });
    if (saved.error) return fail(saved.error);

    const extra = form.role === "student"
      ? { vip: false, contact: { name: "Not set", phone: "000" } }
      : { callsign: base.name.split(" ")[0].toUpperCase(), car: form.car, body: "muscle", paint: "#64748b", engine: "Add details", power: "Not listed", gearbox: "Not listed", seats: Number(form.seats), rate: 2.5, rating: null, trips: 0, playlist: "Not set", bio: "New driver.", approved: false, online: false };
    const local = findByEmail(base.email) || addUser({ ...base, password: "", ...extra });
    signIn(local.id);
  };

  return (
    <AuthShell tab="signup">
      <form onSubmit={submit} className="fade space-y-4">
        <h2 className="title">Join the cruise</h2>
        <div><label className="label" htmlFor="name">Full name</label><input autoComplete="name" {...bind("name")} /></div>
        <div><label className="label" htmlFor="email">College email (.edu)</label><input type="email" placeholder="you@belrose.edu" {...bind("email")} /></div>
        <PasswordField id="password" label="Password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <PasswordField id="confirm" label="Confirm password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        <div><label className="label" htmlFor="role">I want to</label><select {...bind("role")}><option value="student">Ride</option><option value="driver">Drive (needs dispatch approval)</option></select></div>
        {form.role === "driver" && (
          <div className="grid grid-cols-[1fr_5rem] gap-4">
            <div><label className="label" htmlFor="car">Your car</label><input placeholder="1965 Ford Mustang" {...bind("car")} /></div>
            <div><label className="label" htmlFor="seats">Seats</label><input type="number" min="1" max="9" {...bind("seats")} /></div>
          </div>
        )}
        <button className="btn btn-amber w-full !py-3"><Check size={16} />Create account</button>
      </form>
      {error.text && <p key={error.n} role="alert" className="shake mt-3 text-sm text-cherry">{error.text}</p>}
      <p className="mt-5 text-center text-sm text-muted">Already have an account? <Link to="/login" className="font-semibold text-amber hover:underline">Log in</Link></p>
    </AuthShell>
  );
}
