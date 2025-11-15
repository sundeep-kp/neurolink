import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// FIX default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});

// Backend API
const API = "https://winded-overpresumptuous-jami.ngrok-free.dev/";  // your actual backend


function ClickHandler({ onClick }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng);
    },
  });
  return null;
}

export default function Admin() {
  const [home, setHome] = useState(null);
  const [temp, setTemp] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch current home from backend
  useEffect(() => {
    fetch(API + "/home")
      .then((r) => r.json())
      .then((data) => {
        setHome(data);
        setLoading(false);
      });
  }, []);

  // Save updated home location
  async function saveHome() {
    if (!temp) return;

    const r = await fetch(API + "/set-home", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lat: parseFloat(temp.lat.toFixed(6)),
        lng: parseFloat(temp.lng.toFixed(6)),
      }),
    });

    const data = await r.json();
    setHome(data.home);
    alert("Home location saved!");
  }

  if (loading) return <h2 style={{ padding: 20 }}>Loading...</h2>;

  const center = home || { lat: 21.25, lng: 81.63 };

  return (
    <div style={{ height: "100vh", width: "100vw" }}>
      <div style={{ padding: "10px" }}>
        <h2>Admin Panel – Set Home Location</h2>
        {home && (
          <p>
            <strong>Current Home:</strong>
            &nbsp;lat {home.lat.toFixed(6)}, lng {home.lng.toFixed(6)}
          </p>
        )}
        {temp && (
          <p style={{ color: "orange" }}>
            Selected: {temp.lat.toFixed(6)}, {temp.lng.toFixed(6)}
          </p>
        )}
        <button
          onClick={saveHome}
          style={{
            padding: "10px 20px",
            background: "#333",
            color: "white",
            borderRadius: "8px",
            marginTop: "8px",
          }}
        >
          Save Home Location
        </button>
      </div>

      <MapContainer
        center={center}
        zoom={19} // 19 = building level, ~2–3 meter precision
        scrollWheelZoom={true}
        style={{ height: "80%", width: "100%", marginTop: "10px" }}
      >
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* Existing home */}
        {home && <Marker position={home} />}

        {/* Temporary selection */}
        {temp && (
          <Marker
            position={temp}
            draggable={true}
            eventHandlers={{
              dragend: (e) => {
                const latlng = e.target.getLatLng();
                setTemp(latlng);
              },
            }}
          />
        )}

        <ClickHandler onClick={(loc) => setTemp(loc)} />
      </MapContainer>
    </div>
  );
}
