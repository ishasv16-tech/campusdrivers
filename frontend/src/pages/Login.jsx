import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import { homeFor } from "../App";
import AuthShell, { PasswordField } from "../components/AuthShell";
import { loginRemote } from "../auth";
import { useStore } from "../store";

export default function Login() {
  const { user, findByEmail, signIn, addUser } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState({ text: "", n: 0 });
  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const fail = (text) => setError((e) => ({ text, n: e.n + 1 }));

  // Demo buttons use the built-in sample accounts (not stored in MongoDB)
  const demo = (mail) => {
    const found = findByEmail(mail);
    if (!found || found.password !== "demo123") return fail("Demo account not available.");
    signIn(found.id);
  };

  // Real login: the password is checked by the server against MongoDB
  const login = async (e) => {
    e.preventDefault();
    const { user: remote, error } = await loginRemote(email, password);
    if (error) return fail(error);
    const local = findByEmail(remote.email) || addUser(
      remote.role === "driver"
        ? { email: remote.email, name: remote.name, role: "driver", password: "", callsign: remote.name.split(" ")[0].toUpperCase(), car: "Not set", body: "muscle", paint: "#64748b", engine: "Add details", power: "Not listed", gearbox: "Not listed", seats: 4, rate: 2.5, rating: null, trips: 0, playlist: "Not set", bio: "New driver.", approved: false, online: false }
        : { email: remote.email, name: remote.name, role: "student", password: "", vip: false, contact: { name: "Not set", phone: "000" } }
    );
    signIn(local.id);
  };

  return (
    <AuthShell tab="login">
      <h2 className="title">Welcome back</h2>
      <p className="mt-1 mb-5 text-sm text-muted">Log in and get back on the road.</p>
      <form onSubmit={login} className="space-y-4">
        <div><label className="label" htmlFor="email">University email</label><input id="email" type="email" required autoComplete="username" placeholder="you@belrose.edu" value={email} onChange={(e) => setEmail(e.target.value)} className="field" /></div>
        <PasswordField id="password" label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error.text && <p key={error.n} role="alert" className="shake text-sm text-cherry">{error.text}</p>}
        <button className="btn btn-amber w-full !py-3"><LogIn size={16} />Log in</button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">New here? <Link to="/signup" className="font-semibold text-amber hover:underline">Create an account</Link></p>
      <div className="mt-6 border-t border-ink/10 pt-5">
        <p className="mb-3 text-center text-xs text-muted">Quick demo login</p>
        <div className="grid grid-cols-3 gap-2">
          {[["Rider", "student@belrose.edu"], ["Driver", "lane@belrose.edu"], ["Dispatch", "dispatch@belrose.edu"]].map(([label, mail]) => (
            <button key={label} className="btn btn-ghost !px-2" onClick={() => demo(mail)}>{label}</button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
