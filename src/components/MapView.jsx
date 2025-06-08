import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Orange pin-style marker icon configuration
const createOrangeMarkerIcon = () => {
  return L.divIcon({
    className: 'custom-orange-pin',
    html: `<div style="
      position: relative;
      width: 25px;
      height: 41px;
    ">
      <div style="
        background-color: #f97316;
        width: 25px;
        height: 25px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 2px solid white;
        box-shadow: 0 3px 10px rgba(249, 115, 22, 0.4);
        position: absolute;
        top: 0;
        left: 0;
      "></div>
      <div style="
        background-color: white;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        position: absolute;
        top: 6px;
        left: 8.5px;
        z-index: 10;
      "></div>
    </div>`,
    iconSize: [25, 41],
    iconAnchor: [12, 40],
    popupAnchor: [1, -34]
  });
};

/**
 * MapController Component
 * Handles programmatic map control (zoom, pan) based on selected city
 */
const MapController = ({ selectedCity, onMapReady, initialPosition, initialZoom }) => {
  const map = useMap();

  useEffect(() => {
    if (selectedCity) {
      // Smoothly fly to the selected city with nice animation
      map.flyTo([selectedCity.lat, selectedCity.lon], 12, {
        duration: 2, // 2 seconds animation
        easeLinearity: 0.1
      });
    }
  }, [selectedCity, map]);

  // Set up map controller for external control
  useEffect(() => {
    if (onMapReady) {
      onMapReady({
        resetView: () => {
          map.setView(initialPosition, initialZoom, {
            animate: true,
            duration: 2.0
          });
        }
      });
    }
  }, [map, onMapReady, initialPosition, initialZoom]);

  return null;
};

/**
 * MapView Component
 * Renders an interactive Leaflet map with city markers
 * 
 * @param {Array} cities - Array of city objects with lat, lon, name, country, tagline
 * @param {Function} onMarkerClick - Callback function when a marker is clicked
 * @param {Object} selectedCity - Currently selected city object
 * @param {Function} onRandomCity - Callback function to handle random city selection
 */
const MapView = ({ cities, onMarkerClick, selectedCity, onRandomCity, onMapReady }) => {
  // Map configuration
  const position = [20, 0]; // Initial center position
  const zoom = 2; // Initial zoom level



  /**
   * Handle random city selection
   */
  const handleRandomCity = () => {
    if (cities && cities.length > 0) {
      const randomIndex = Math.floor(Math.random() * cities.length);
      const randomCity = cities[randomIndex];
      onRandomCity(randomCity);
    }
  };

  return (
    <div className="relative w-full h-full">
      {/* Enhanced Random City Button */}
      <div className="absolute top-6 right-6 z-[1000]">
        <button
          onClick={handleRandomCity}
          className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:via-amber-600 hover:to-orange-700 text-white px-6 py-3 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 font-bold backdrop-blur-sm border border-orange-300/50 flex items-center gap-2"
        >
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          Random City
        </button>
      </div>

      {/* Map Container */}
      <MapContainer
        center={position}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <MapController 
          selectedCity={selectedCity} 
          onMapReady={onMapReady}
          initialPosition={position}
          initialZoom={zoom}
        />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {cities && cities.map((city) => (
          <Marker
            key={city.id}
            position={[city.lat, city.lon]}
            icon={createOrangeMarkerIcon()}
            eventHandlers={{
              click: () => onMarkerClick(city)
            }}
          >
            <Popup>
              <div className="text-center p-2">
                <h3 className="font-bold text-lg text-gray-900">{city.name}</h3>
                <p className="text-sm text-gray-600">{city.country}</p>
                <p className="text-xs text-gray-500 mt-1 italic">"{city.tagline}"</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView; 