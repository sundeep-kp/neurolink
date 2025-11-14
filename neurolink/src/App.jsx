import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import FaceIdentify from "./pages/FaceIdentify";
import FaceRegister from "./pages/FaceRegister";
import FaceLogin from "./pages/FaceLogin";  // <-- IMPORTANT

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/identify" element={<FaceIdentify />} />
      <Route path="/register" element={<FaceRegister />} />
      <Route path="/login" element={<FaceLogin />} />   {/* <-- REQUIRED */}
    </Routes>
  );
}
