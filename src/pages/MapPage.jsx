import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { electionApi } from '../services/api';
import { MapPin, Navigation, Info, Clock } from 'lucide-react';

// Fix Leaflet icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const ChangeView = ({ center, zoom }) => {
  const map = useMap();
  map.setView(center, zoom);
  return null;
};

const MapPage = ({ boothsData = [] }) => {
  const [booths, setBooths] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState([13.0827, 80.2707]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooths = async () => {
      try {
        const data = await electionApi.getBooths();
        if (data && data.length > 0) {
          setBooths(data);
        } else {
          setBooths(boothsData);
        }
      } catch (err) {
        console.error(err);
        setBooths(boothsData);
      } finally {
        setLoading(false);
      }
    };
    fetchBooths();
  }, [boothsData]);

  const findUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          setMapCenter([latitude, longitude]);
        },
        (error) => console.error(error)
      );
    }
  };

  if (loading && booths.length === 0) return <div className="p-12 text-center">Loading map data...</div>;

  return (
    <div className="map-container">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold">Find Your Booth</h2>
          <p className="text-slate-600 dark:text-slate-400">Locate your designated polling station on the map.</p>
        </div>
        <button 
          onClick={findUserLocation}
          className="find-location-btn"
        >
          <Navigation size={18} /> Find My Location
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        <div className="lg:col-span-2 h-[500px] rounded-3xl overflow-hidden shadow-2xl border dark:border-slate-800" style={{ zIndex: 1 }}>
          <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <ChangeView center={mapCenter} zoom={13} />
            
            {(booths || []).map((booth) => (
              <Marker key={booth.id} position={[booth.lat || 13.08, booth.lng || 80.27]}>
                <Popup>
                  <div className="p-2">
                    <h4 className="font-bold text-slate-900">{booth.name}</h4>
                    <p className="text-xs text-slate-600 mt-1">{booth.address}</p>
                    <a 
                      href={`https://www.google.com/maps/dir/?api=1&destination=${booth.lat || 13.08},${booth.lng || 80.27}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-3 text-xs text-election-saffron font-bold hover:underline"
                    >
                      Get Directions →
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}

            {userLocation && (
              <Marker position={userLocation}>
                <Popup>You are here</Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        <div className="map-info-card">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Info size={20} className="text-election-saffron" />
            Quick Info
          </h3>
          <ul className="quick-info-list">
            <li className="flex gap-3">
              <span className="font-bold">Date:</span> May 2026
            </li>
            <li className="flex gap-3">
              <span className="font-bold">Time:</span> 7:00 AM - 6:00 PM
            </li>
            <li className="flex gap-3">
              <span className="font-bold">Required:</span> Voter ID (EPIC Card) or approved ID proofs.
            </li>
          </ul>
        </div>
      </div>

      <div style={{ marginTop: '48px' }}>
        <h3 className="text-2xl font-bold flex items-center gap-2 mb-6">📍 NEARBY BOOTHS</h3>
        <div className="booths-list">
          {(booths || []).map((booth) => (
            <div key={booth.id} className="booth-card">
              <div className="booth-header flex justify-between items-start mb-3">
                <span className="booth-number px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs font-bold">{booth.boothNo || `Booth ${booth.id}`}</span>
                <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-black" style={{ color: 'var(--green)' }}>
                  ● {booth.status || "Active"}
                </span>
              </div>
              <h4 className="font-bold text-lg mb-2">{booth.name}</h4>
              <p className="text-sm text-slate-500 mb-1">📍 {booth.address}</p>
              <p className="text-sm text-slate-500 mb-1">🚶 {booth.distance || "N/A"} away</p>
              <p className="text-sm text-slate-500 mb-1">🕐 {booth.timing || "7:00 AM - 6:00 PM"}</p>
              <p className="text-sm text-slate-500 mb-4">👥 {booth.totalVoters || "1000+"} voters</p>
              <button 
                className="directions-btn"
                onClick={() => window.open(
                  `https://maps.google.com?q=${encodeURIComponent(booth.name + ' ' + (booth.address || ""))}`,
                  '_blank'
                )}>
                🗺️ Get Directions
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MapPage;
