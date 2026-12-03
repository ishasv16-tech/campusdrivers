// Simulated car movement (there is no GPS in this demo)
import { useEffect, useState } from "react";
import { pointAt, routePoints } from "./components/CampusMap";
import { PLACES, place } from "./data";

export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(id); }, [ms]);
  return now;
}

const BASES = ["Student Union", "Main Street", "Stadium", "Boardwalk"];
export const baseOf = (driverId) => BASES[(driverId.charCodeAt(driverId.length - 1) || 0) % BASES.length];

export function tripState(ride, now) {
  const t = Math.min(Math.max((now - ride.statusAt) / 45000, 0), 0.95);
  const base = baseOf(ride.driverId) === ride.from ? PLACES.find((p) => p.name !== ride.from).name : baseOf(ride.driverId);
  if (ride.status === "Accepted") { const route = routePoints(base, ride.from); return { route, position: pointAt(route, t), value: t * 0.3, text: "On the way to pickup" }; }
  const route = routePoints(ride.from, ride.to);
  if (ride.status === "Arrived") return { route, position: [place(ride.from).x, place(ride.from).y], value: 0.35, text: "Your driver has arrived" };
  if (ride.status === "In Progress") return { route, position: pointAt(route, t), value: 0.4 + t * 0.55, text: "Cruising to your drop-off" };
  if (ride.status === "Completed") return { route, position: [place(ride.to).x, place(ride.to).y], value: 1, text: "You've arrived" };
  if (ride.status === "Pending") return { route, position: null, value: 0.05, text: "Waiting for the driver to accept" };
  return { route, position: null, value: 0, text: "Ride cancelled" };
}

export const whenText = (r) => r.asap ? "Right now" : new Date(r.when).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

// The share link carries a snapshot of the trip. It holds no email or phone number.
export function shareLink(ride, driver) {
  const snap = { id: ride.id, driverId: ride.driverId, from: ride.from, to: ride.to, status: ride.status, statusAt: ride.statusAt, callsign: driver.callsign, name: driver.name, car: driver.car };
  return `${location.origin}/share?trip=${encodeURIComponent(JSON.stringify(snap))}`;
}
