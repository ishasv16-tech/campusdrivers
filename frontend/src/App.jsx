import { useEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import { Empty } from "./components/UI";
import { useStore } from "./store";
import Admin from "./pages/Admin";
import Driver from "./pages/Driver";
import Garage from "./pages/Garage";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PastDrives from "./pages/PastDrives";
import Pass from "./pages/Pass";
import Rides from "./pages/Rides";
import Share from "./pages/Share";
import Trip from "./pages/Trip";

export const homeFor = (role) => ({ driver: "/driver", admin: "/admin" })[role] || "/";

function Only({ role, children }) {
  const { user } = useStore();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Empty title="Wrong lane"><p className="text-sm text-muted">Your account can't open this page.</p><Link className="btn btn-amber" to={homeFor(user.role)}>Take me home</Link></Empty>;
  return children;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const student = (page) => <Only role="student">{page}</Only>;
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/share" element={<Share />} />
      <Route element={<Layout />}>
        <Route path="/" element={student(<Home />)} />
        <Route path="/garage/:id" element={student(<Garage />)} />
        <Route path="/trip" element={student(<Trip />)} />
        <Route path="/rides" element={student(<Rides />)} />
        <Route path="/pass" element={student(<Pass />)} />
        <Route path="/driver" element={<Only role="driver"><Driver /></Only>} />
        <Route path="/driver/history" element={<Only role="driver"><PastDrives /></Only>} />
        <Route path="/admin" element={<Only role="admin"><Admin /></Only>} />
        <Route path="*" element={<Empty title="404 · Dead end road"><Link className="btn btn-amber" to="/">Go home</Link></Empty>} />
      </Route>
    </Routes>
  );
}
