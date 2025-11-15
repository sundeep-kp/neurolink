// src/components/TrackingMap.jsx
import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// ICONS (replace with your own if you want)
const homeIcon = new L.Icon({
  iconUrl: "/icons/home.png",
  iconSize: [42, 42],
  iconAnchor: [21, 42],
});

const patientIcon = new L.Icon({
  iconUrl: "/icons/patient.png",
  iconSize: [42, 42],
  iconAnchor: [21, 42],
});

// Auto recenter map when coords update
function Recenter({ coords }) {
  const map = useMap();
  useEffect(() => {
    map.setView(coords, 16);
  }, [coords]);
  return null;
}

// Haversine distance (meters)
function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const p1 = lat1 * Math.PI/180;
  const p2 = lat2 * Math.PI/180;
  const dp = (lat2 - lat1) * Math.PI/180;
  const dl = (lon2 - lon1) * Math.PI/180;

  const a =
    Math.sin(dp/2) * Math.sin(dp/2) +
    Math.cos(p1) * Math.cos(p2) *
    Math.sin(dl/2) * Math.sin(dl/2);

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function TrackingMap({ home, patient }) {

  // Compute readable distance
  const distMeters = getDistanceMeters(
    home.lat, home.lng,
    patient.lat, patient.lng
  );

  const distanceText =
    distMeters < 1000
      ? `${Math.round(distMeters)} meters`
      : `${(distMeters / 1000).toFixed(2)} km`;

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>

      {/* Floating text overlay */}
      <div
        style={{
          position: "absolute",
          top: 10,
          left: 10,
          zIndex: 5000,
          padding: "6px 12px",
          background: "rgba(0,0,0,0.55)",
          color: "white",
          borderRadius: "8px",
          fontSize: "14px",
          fontWeight: "bold"
        }}
      >
        Distance from Home: {distanceText}
      </div>

      <MapContainer
        center={home}
        zoom={16}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* Auto re-center on patient location */}
        <Recenter coords={patient} />

        {/* HOME Marker */}
        <Marker position={home} icon={homeIcon}>
          <Popup>
            <b>Home (IIIT Naya Raipur)</b><br />
            {distanceText} from your location.
          </Popup>
        </Marker>

        {/* PATIENT Marker */}
        <Marker position={patient} icon={patientIcon}>
          <Popup>
            <b>You are here</b><br />
            Distance from home: {distanceText}
          </Popup>
        </Marker>

        {/* Line between home ↔ patient */}
        <Polyline positions={[home, patient]} color="cyan" />
      </MapContainer>

    </div>
  );
}
