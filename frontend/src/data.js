// All places, people, prices and car specs below are sample data. Edit freely.
export const PLACES = [
  { name: "North Dorms", x: 140, y: 120, kind: "dorm" },
  { name: "East Dorms", x: 580, y: 120, kind: "dorm" },
  { name: "Belrose Library", x: 360, y: 260, kind: "campus" },
  { name: "Student Union", x: 580, y: 260, kind: "campus" },
  { name: "Stadium", x: 140, y: 400, kind: "campus" },
  { name: "Frat Row", x: 360, y: 520, kind: "party" },
  { name: "Greek House Lane", x: 140, y: 520, kind: "party" },
  { name: "Downtown Diner", x: 860, y: 400, kind: "town" },
  { name: "Main Street", x: 860, y: 120, kind: "town" },
  { name: "Boardwalk", x: 720, y: 520, kind: "town" },
];
export const place = (name) => PLACES.find((p) => p.name === name) || PLACES[0];

export const ACTIVE = ["Pending", "Accepted", "Arrived", "In Progress"];
export const ONGOING = ["Accepted", "Arrived", "In Progress"];

export function localDate(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const miles = (a, b) => dist(place(a), place(b)) / 300;
export const fare = (a, b, driver, vip) => {
  const total = 3 + miles(a, b) * driver.rate;
  return (vip ? total * 0.85 : total).toFixed(2);
};

export function seed() {
  const student = { id: "s1", role: "student", password: "demo123", name: "Demo Student", email: "student@belrose.edu", vip: false, contact: { name: "Sample Contact", phone: "000-000-0000" } };
  const driver = (id, name, callsign, car, extra) => ({ id, role: "driver", password: "demo123", name, callsign, email: `${name.toLowerCase()}@belrose.edu`, approved: true, online: true, ...car, ...extra });
  const list = [
    driver("d1", "Lane", "SUNSET", { car: "1967 Chevrolet Camaro", body: "convertible", paint: "#3b82c4", photo: "/cars/lane.jpg", file: "1967 blue Chevrolet Camaro convertible side.JPG", engine: "327 V8", power: "275 hp", gearbox: "4-speed", seats: 4 }, { rate: 2.5, rating: 4.9, trips: 212, playlist: "Golden Hour Drive", bio: "Top down whenever the weather allows. Ask about the best sunset route." }),
    driver("d2", "Donovan", "NIGHTHAWK", { car: "1970 Dodge Charger", body: "muscle", paint: "#b4533c", photo: "/cars/donovan.jpg", file: "1970 Dodge Charger R-T (16777116820).jpg", engine: "383 V8", power: "330 hp", gearbox: "Automatic", seats: 4 }, { rate: 2.75, rating: 4.8, trips: 178, playlist: "Midnight Rock", bio: "Late-shift regular. Smooth rides and a loud engine." }),
    driver("d3", "Lewis", "SKIPPER", { car: "1963 Ford Country Squire", body: "wagon", paint: "#b98233", photo: "/cars/lewis.jpg", file: "1963 Ford Country Squire.jpg", engine: "352 V8", power: "250 hp", gearbox: "Automatic", seats: 7 }, { rate: 3, rating: 4.9, trips: 143, playlist: "Road Trip Singalong", bio: "Room for the whole crew, plus bags." }),
    driver("d4", "Adam", "VELVET", { car: "1959 Cadillac Series 62", body: "fins", paint: "#8d5a97", photo: "/cars/adam.jpg", file: "Red 1959 Cadillac Series 62 Convertible.jpg", engine: "390 V8", power: "325 hp", gearbox: "Automatic", seats: 5 }, { rate: 3.5, rating: 5.0, trips: 96, playlist: "Slow Jams After Dark", bio: "Big fins, soft seats, dressed-up nights.", online: false }),
  ];

  // Sample past drives: [driver, rider, pickup, drop-off, status, days ago, rider rating]
  const history = [
    ["d1", "s1", "North Dorms", "Downtown Diner", "Completed", 2, 0],
    ["d1", "s2", "Frat Row", "East Dorms", "Completed", 3, 5],
    ["d1", "s3", "Belrose Library", "Boardwalk", "Completed", 6, 5],
    ["d1", "s2", "Stadium", "Student Union", "Cancelled", 8, 0],
    ["d1", "s3", "Main Street", "North Dorms", "Completed", 12, 4],
    ["d2", "s2", "Greek House Lane", "North Dorms", "Completed", 1, 5],
    ["d2", "s3", "Downtown Diner", "Stadium", "Completed", 4, 4],
    ["d3", "s1", "Belrose Library", "Boardwalk", "Completed", 5, 0],
    ["d3", "s2", "East Dorms", "Main Street", "Completed", 9, 5],
    ["d4", "s3", "Student Union", "Downtown Diner", "Completed", 7, 5],
  ];
  const rides = history.map(([driverId, studentId, from, to, status, days, rating], i) => {
    const when = Date.now() - days * 86400000 - i * 2700000;
    return { id: `r${i + 1}`, studentId, driverId, from, to, status, when, asap: false, statusAt: when, rating, fare: fare(from, to, list.find((d) => d.id === driverId), false), songs: [] };
  });
  const rider = (id, name, email) => ({ id, role: "student", password: "demo123", name, email, vip: false, contact: { name: "Sample Contact", phone: "000-000-0000" } });

  return {
    users: [student, rider("s2", "Sample Rider A", "rider.a@belrose.edu"), rider("s3", "Sample Rider B", "rider.b@belrose.edu"), { id: "a1", role: "admin", password: "demo123", name: "Dispatch", email: "dispatch@belrose.edu" }, ...list],
    rides,
  };
}
