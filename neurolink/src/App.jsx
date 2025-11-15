import { Routes, Route } from "react-router-dom";
import "./store/BubbleActions.js";

// pages
import Home from "./pages/Home";
import FaceIdentify from "./pages/FaceIdentify";
import FaceRegister from "./pages/FaceRegister";
import FaceLogin from "./pages/FaceLogin";
import AddFamily from "./pages/AddFamily";
import Admin from "./pages/Admin";
import Reminders from "./pages/Reminders";
import Notes from "./pages/Notes";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<FaceLogin />} />
      <Route path="/notes" element={<Notes />} />
      <Route path="/reminders" element={<Reminders />} />
      <Route path="/identify" element={<FaceIdentify />} />
      <Route path="/register" element={<FaceRegister />} />
      <Route path="/add-family" element={<AddFamily />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
}
