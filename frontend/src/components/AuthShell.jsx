import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import CampusScene from "./CampusScene";
import { Brand } from "./Layout";

export default function AuthShell({ tab, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden border-r border-ink/8 lg:block">
        <CampusScene className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-asphalt via-asphalt/60 to-transparent" />
        <div className="relative p-10">
          <Brand />
          <p className="eyebrow rise mt-8">Belrose University</p>
          <h1 className="rise mt-2 font-display text-6xl leading-[0.95] text-ink">Ride vintage.<br /><span className="text-amber">Get home safe.</span></h1>
        </div>
      </section>

      <section className="flex items-center justify-center p-4 py-8">
        <div className="panel pop w-full max-w-md !p-7">
          <div className="mb-6 space-y-4 lg:hidden"><Brand /><CampusScene className="h-36 w-full rounded-2xl" /></div>
          <nav className="relative mb-6 grid grid-cols-2 rounded-full border border-ink/10 bg-asphalt p-1">
            <span className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-amber transition-transform duration-300 ${tab === "signup" ? "translate-x-full" : ""}`} />
            {[["login", "Log in"], ["signup", "Sign up"]].map(([id, label]) => (
              <Link key={id} to={`/${id}`} aria-current={tab === id ? "page" : undefined} className={`relative py-2 text-center font-sign text-sm tracking-wider uppercase transition ${tab === id ? "text-white" : "text-muted hover:text-ink"}`}>{label}</Link>
            ))}
          </nav>
          {children}
        </div>
      </section>
    </div>
  );
}

export function PasswordField({ id, label, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} required minLength={6} autoComplete={autoComplete} value={value} onChange={onChange} className="field !pr-12" />
        <button type="button" onClick={() => setShow(!show)} aria-label={`${show ? "Hide" : "Show"} ${label.toLowerCase()}`} className="absolute top-2.5 right-3 p-1 text-muted hover:text-amber">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
    </div>
  );
}
