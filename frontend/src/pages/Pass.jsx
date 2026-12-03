import { GlassWater, Moon, Percent, Ticket } from "lucide-react";
import { Toggle } from "../components/UI";
import { useStore } from "../store";

const PERKS = [[Percent, "15% off", "Applied to fares on new bookings"], [Moon, "Late-night style", "A VIP badge on your trip screen"], [GlassWater, "Party-night extras", "Sample perk: free water in the car"]];

export default function Pass() {
  const { user, patchUser } = useStore();
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="title rise">VIP party pass</h1>
      <div className={`pop rounded-3xl p-1 transition duration-500 hover:-rotate-1 hover:scale-[1.02] ${user.vip ? "holo" : "bg-ink/12"}`}>
        <div className="rounded-[20px] bg-asphalt/85 p-6">
          <div className="flex justify-between"><p className="eyebrow">Belrose after dark</p><Ticket className="text-amber" /></div>
          <p className="neon mt-8 font-display text-5xl text-amber">Midnight VIP</p>
          <div className="mt-3 flex justify-between border-t border-dashed border-ink/25 pt-3 text-sm"><span>{user.name}</span><span className={user.vip ? "text-teal" : "text-muted"}>{user.vip ? "ACTIVE" : "INACTIVE"}</span></div>
        </div>
      </div>
      <div className="panel"><Toggle checked={user.vip} onChange={(v) => patchUser(user.id, { vip: v }, v ? "Party pass on." : "Party pass off.")} label="Turn on demo pass (no payment)" /></div>
      <div className="grid gap-4 sm:grid-cols-3">{PERKS.map(([Icon, title, text], i) => <div key={title} className="rise" style={{ animationDelay: `${i * 90}ms` }}><div className="panel lift h-full"><Icon className="text-teal" /><p className="mt-3 font-display text-2xl">{title}</p><p className="text-sm text-muted">{text}</p></div></div>)}</div>
    </div>
  );
}
