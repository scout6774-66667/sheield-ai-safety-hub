import React, { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { ShieldCheck, Navigation } from "lucide-react";
import type { RouteOption, SafetyMapMarker } from "@/lib/safety-intelligence-types";

export type MapLayer = "safety" | "heatmap" | "safezones" | "transport" | "lighting";

export interface SafetyLeafletMapProps {
  activeLayer: MapLayer;
  activeRouteId?: string;
  onSelectRoute?: (routeId: string) => void;
  mapFeatures?: {
    markers: SafetyMapMarker[];
    heatPoints: Array<{ lat: number; lng: number; intensity: number }>;
    safeZonesCount: number;
    incidentCount: number;
    lightingIssueCount: number;
    transitStopCount: number;
  };
  routes?: RouteOption[];
  userLocation?: {
    name: string;
    coordinates: { lat: number; lng: number };
  };
  isFullscreen?: boolean;
}

// ---------------------------------------------------------------------------
// Custom Vector DivIcons (Crisp, High-DPI, 0 Broken Image Dependencies)
// ---------------------------------------------------------------------------

const userLocationIcon = L.divIcon({
  className: "sheield-user-marker",
  html: `
    <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;">
      <div style="position: absolute; width: 34px; height: 34px; border-radius: 50%; background: rgba(37, 99, 235, 0.22); animation: pulse 2s infinite ease-in-out;"></div>
      <div style="position: absolute; width: 20px; height: 20px; border-radius: 50%; background: #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.2);"></div>
      <div style="position: relative; width: 12px; height: 12px; border-radius: 50%; background: #2563EB; border: 2px solid #ffffff;"></div>
    </div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

const incidentIcon = L.divIcon({
  className: "sheield-incident-marker",
  html: `
    <div style="position: relative; cursor: pointer; filter: drop-shadow(0 4px 6px rgba(243, 91, 99, 0.45));">
      <div style="width: 28px; height: 28px; border-radius: 50% 50% 50% 0; background: #F35B63; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2px solid #ffffff;">
        <svg style="transform: rotate(45deg); width: 14px; height: 14px; color: #ffffff;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

const safeZoneIcon = L.divIcon({
  className: "sheield-safezone-marker",
  html: `
    <div style="position: relative; cursor: pointer; filter: drop-shadow(0 4px 6px rgba(38, 184, 117, 0.45));">
      <div style="width: 28px; height: 28px; border-radius: 50% 50% 50% 0; background: #26B875; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2px solid #ffffff;">
        <svg style="transform: rotate(45deg); width: 14px; height: 14px; color: #ffffff;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="m9 12 2 2 4-4"/>
        </svg>
      </div>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

const lightingIcon = L.divIcon({
  className: "sheield-lighting-marker",
  html: `
    <div style="position: relative; cursor: pointer; filter: drop-shadow(0 4px 6px rgba(245, 184, 61, 0.45));">
      <div style="width: 28px; height: 28px; border-radius: 50% 50% 50% 0; background: #F5B83D; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2px solid #ffffff;">
        <svg style="transform: rotate(45deg); width: 14px; height: 14px; color: #ffffff;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>
          <path d="M9 18h6"/>
          <path d="M10 22h4"/>
        </svg>
      </div>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

const transportIcon = L.divIcon({
  className: "sheield-transport-marker",
  html: `
    <div style="position: relative; cursor: pointer; filter: drop-shadow(0 4px 6px rgba(140, 75, 177, 0.45));">
      <div style="width: 28px; height: 28px; border-radius: 50% 50% 50% 0; background: #8C4BB1; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2px solid #ffffff;">
        <svg style="transform: rotate(45deg); width: 14px; height: 14px; color: #ffffff;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 6v6"/>
          <path d="M15 6v6"/>
          <path d="M2 12h19.6"/>
          <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.6-.5-1-1-1H3c-.5 0-1 .4-1 1 0 .4.1.8.2 1.2.3 1.1.8 2.8.8 2.8h3"/>
          <circle cx="7" cy="18" r="2"/>
          <path d="M9 18h5"/>
          <circle cx="16" cy="18" r="2"/>
        </svg>
      </div>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

const originIcon = L.divIcon({
  className: "sheield-origin-marker",
  html: `
    <div style="position: relative; cursor: pointer; filter: drop-shadow(0 4px 6px rgba(110, 45, 98, 0.4));">
      <div style="width: 26px; height: 26px; border-radius: 50%; background: #6E2D62; border: 2.5px solid #ffffff; display: flex; align-items: center; justify-content: center; color: #ffffff; font-weight: bold; font-size: 11px;">
        A
      </div>
    </div>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  popupAnchor: [0, -13],
});

const destinationIcon = L.divIcon({
  className: "sheield-dest-marker",
  html: `
    <div style="position: relative; cursor: pointer; filter: drop-shadow(0 4px 6px rgba(243, 91, 99, 0.4));">
      <div style="width: 26px; height: 26px; border-radius: 50%; background: #F35B63; border: 2.5px solid #ffffff; display: flex; align-items: center; justify-content: center; color: #ffffff; font-weight: bold; font-size: 11px;">
        B
      </div>
    </div>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  popupAnchor: [0, -13],
});

// Helper to convert GeoJSON [lng, lat] coordinates to Leaflet [lat, lng]
function toLeafletLatLng(coord: [number, number]): [number, number] {
  if (coord[0] > 50 && coord[1] < 40) {
    // Input is [lng, lat] (standard for India / Kolkata ~88 lng, ~22 lat)
    return [coord[1], coord[0]];
  }
  return [coord[0], coord[1]];
}

// ---------------------------------------------------------------------------
// Map Controller: Viewport Management, InvalidateSize, and Auto-Bounds
// ---------------------------------------------------------------------------

function MapController({
  userCoords,
  activeRoute,
  isFullscreen,
}: {
  userCoords: { lat: number; lng: number };
  activeRoute?: RouteOption;
  isFullscreen?: boolean;
}) {
  const map = useMap();
  const hasFittedRoute = useRef<string | null>(null);

  // Resize invalidation whenever mount or fullscreen state shifts
  useEffect(() => {
    map.invalidateSize();
    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [map, isFullscreen]);

  // When active route changes, fit the map view to show the corridor
  useEffect(() => {
    if (activeRoute?.geometry && activeRoute.geometry.length > 1) {
      if (hasFittedRoute.current !== activeRoute.id) {
        hasFittedRoute.current = activeRoute.id;
        const latLngs = activeRoute.geometry.map(toLeafletLatLng);
        try {
          const bounds = L.latLngBounds(latLngs);
          map.fitBounds(bounds, {
            padding: [45, 45],
            maxZoom: 14,
            animate: true,
          });
        } catch {
          // ignore geometry errors
        }
      }
    }
  }, [activeRoute, map]);

  return null;
}

// ---------------------------------------------------------------------------
// Main Leaflet Component (Client Only)
// ---------------------------------------------------------------------------

export const SafetyLeafletMap: React.FC<SafetyLeafletMapProps> = ({
  activeLayer,
  activeRouteId = "recommended-safest",
  onSelectRoute,
  mapFeatures,
  routes,
  userLocation,
  isFullscreen,
}) => {
  const defaultCenter: [number, number] = [22.5726, 88.3639]; // Kolkata Center
  const center: [number, number] = userLocation?.coordinates
    ? [userLocation.coordinates.lat, userLocation.coordinates.lng]
    : defaultCenter;

  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);

  // Active route
  const activeRoute = useMemo(() => {
    if (!routes || routes.length === 0) return undefined;
    return routes.find((r) => r.id === activeRouteId) || routes[0];
  }, [routes, activeRouteId]);

  // Recenter handler
  const handleRecenter = () => {
    if (mapInstance && userLocation?.coordinates) {
      mapInstance.setView([userLocation.coordinates.lat, userLocation.coordinates.lng], 13, {
        animate: true,
      });
    }
  };

  // Zoom handlers
  const handleZoomIn = () => {
    if (mapInstance) mapInstance.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapInstance) mapInstance.zoomOut();
  };

  // Filter markers based on active layer
  const filteredMarkers = useMemo(() => {
    if (!mapFeatures?.markers) return [];
    if (activeLayer === "safety") return mapFeatures.markers;
    if (activeLayer === "heatmap") return mapFeatures.markers.filter((m) => m.type === "incident");
    if (activeLayer === "safezones")
      return mapFeatures.markers.filter((m) => m.type === "safe_zone");
    if (activeLayer === "transport")
      return mapFeatures.markers.filter((m) => m.type === "transport");
    if (activeLayer === "lighting") return mapFeatures.markers.filter((m) => m.type === "lighting");
    return mapFeatures.markers;
  }, [mapFeatures?.markers, activeLayer]);

  // Heatmap points
  const heatPoints = useMemo(() => {
    if (activeLayer !== "heatmap" || !mapFeatures?.heatPoints) return [];
    return mapFeatures.heatPoints;
  }, [activeLayer, mapFeatures?.heatPoints]);

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={true}
        zoomControl={false}
        className="w-full h-full z-0"
        ref={setMapInstance}
      >
        {/* CartoDB Positron Tile Layer (Soft, low-contrast, warm cream aesthetic matching SHEield AI) */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          subdomains={["a", "b", "c", "d"]}
          maxZoom={19}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>'
        />

        <MapController
          userCoords={userLocation?.coordinates || { lat: 22.5726, lng: 88.3639 }}
          activeRoute={activeRoute}
          isFullscreen={isFullscreen}
        />

        {/* 1. Heatmap layer circles */}
        {activeLayer === "heatmap" &&
          heatPoints.map((pt, i) => (
            <React.Fragment key={`heat-${i}`}>
              <Circle
                center={[pt.lat, pt.lng]}
                radius={450}
                pathOptions={{
                  fillColor: "#F35B63",
                  fillOpacity: Math.min(0.4, pt.intensity * 0.4),
                  color: "#F5B83D",
                  weight: 1,
                  opacity: 0.25,
                }}
              />
              <Circle
                center={[pt.lat, pt.lng]}
                radius={220}
                pathOptions={{
                  fillColor: "#F35B63",
                  fillOpacity: Math.min(0.65, pt.intensity * 0.6),
                  color: "#F35B63",
                  weight: 1.5,
                  opacity: 0.5,
                }}
              />
            </React.Fragment>
          ))}

        {/* 2. Route Polylines */}
        {routes &&
          routes.map((route) => {
            if (!route.geometry || route.geometry.length < 2) return null;
            const isSelected = route.id === activeRouteId;
            const latLngs = route.geometry.map(toLeafletLatLng);

            return (
              <Polyline
                key={route.id}
                positions={latLngs}
                pathOptions={{
                  color: isSelected ? "#6E2D62" : "#8C4BB1",
                  weight: isSelected ? 5.5 : 4,
                  opacity: isSelected ? 0.95 : 0.65,
                  dashArray: isSelected ? undefined : "8, 6",
                  lineCap: "round",
                  lineJoin: "round",
                }}
                eventHandlers={{
                  click: () => onSelectRoute?.(route.id),
                }}
              >
                <Popup>
                  <div className="p-1 max-w-[200px]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-[#54204E]">{route.title}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                          route.badgeVariant === "green"
                            ? "bg-[#E8F8F0] text-[#26B875]"
                            : route.badgeVariant === "amber"
                              ? "bg-[#FEF7EA] text-[#D97706]"
                              : "bg-[#FDECEE] text-[#F35B63]"
                        }`}
                      >
                        {route.badgeLabel} • {route.score}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#817180]">
                      {route.distance} • {route.duration}
                    </p>
                    <button
                      onClick={() => onSelectRoute?.(route.id)}
                      className="mt-2 w-full text-center py-1 rounded-md text-[10px] font-bold bg-[#6E2D62] text-white hover:bg-[#54204E] transition"
                    >
                      {isSelected ? "Active Route" : "Select This Route"}
                    </button>
                  </div>
                </Popup>
              </Polyline>
            );
          })}

        {/* 3. Origin and Destination Waypoint Markers for active route */}
        {activeRoute?.geometry && activeRoute.geometry.length > 1 && (
          <>
            <Marker position={toLeafletLatLng(activeRoute.geometry[0])} icon={originIcon}>
              <Popup>
                <div className="p-1 text-xs">
                  <span className="font-bold text-[#6E2D62]">Origin (A)</span>
                  <p className="text-[11px] text-[#817180]">
                    {userLocation?.name || "Starting Point"}
                  </p>
                </div>
              </Popup>
            </Marker>
            <Marker
              position={toLeafletLatLng(activeRoute.geometry[activeRoute.geometry.length - 1])}
              icon={destinationIcon}
            >
              <Popup>
                <div className="p-1 text-xs">
                  <span className="font-bold text-[#F35B63]">Destination (B)</span>
                  <p className="text-[11px] text-[#817180]">Target Location</p>
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {/* 4. User Location Marker */}
        {userLocation?.coordinates && (
          <Marker
            position={[userLocation.coordinates.lat, userLocation.coordinates.lng]}
            icon={userLocationIcon}
          >
            <Popup>
              <div className="p-1 text-xs">
                <span className="font-bold text-[#2563EB]">Your Location</span>
                <p className="text-[11px] text-[#817180]">{userLocation.name}</p>
                <p className="text-[10px] text-[#A69AA5]">
                  {userLocation.coordinates.lat.toFixed(4)},{" "}
                  {userLocation.coordinates.lng.toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* 5. Geographic Safety Markers */}
        {filteredMarkers.map((marker) => {
          let icon = incidentIcon;
          if (marker.type === "safe_zone") icon = safeZoneIcon;
          else if (marker.type === "lighting") icon = lightingIcon;
          else if (marker.type === "transport") icon = transportIcon;

          return (
            <Marker key={marker.id} position={[marker.lat, marker.lng]} icon={icon}>
              <Popup>
                <div className="p-1 max-w-[220px]">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        marker.type === "safe_zone"
                          ? "bg-[#E8F8F0] text-[#26B875] border border-[#C6EFD9]"
                          : marker.type === "lighting"
                            ? "bg-[#FEF7EA] text-[#D97706] border border-[#FDE68A]"
                            : marker.type === "transport"
                              ? "bg-[#F3E8FF] text-[#8C4BB1] border border-[#E9D5FF]"
                              : "bg-[#FDECEE] text-[#F35B63] border border-[#FAD4D8]"
                      }`}
                    >
                      {marker.type === "safe_zone"
                        ? "Safe Haven"
                        : marker.type === "lighting"
                          ? "Lighting Hazard"
                          : marker.type === "transport"
                            ? "Transit Point"
                            : `${marker.severity} Incident`}
                    </span>
                    {marker.verified && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-[#E8F8F0] text-[#26B875]">
                        Verified
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-xs text-[#54204E] mb-1">{marker.title}</h4>
                  <p className="text-[11px] text-[#817180] leading-snug">{marker.description}</p>
                  <div className="text-[10px] text-[#A69AA5] mt-1.5 flex items-center justify-between">
                    <span>{marker.timeAgo}</span>
                    <span>
                      {marker.lat.toFixed(4)}, {marker.lng.toFixed(4)}
                    </span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Floating HUD Controls (Recenter, Zoom In, Zoom Out) */}
      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-[1000] pointer-events-auto">
        <button
          onClick={handleRecenter}
          title="Recenter on current location"
          className="h-8 w-8 bg-white/95 rounded-xl shadow-md border border-[#F0E4E9] flex items-center justify-center text-[#54204E] hover:bg-[#FDF4F7] transition cursor-pointer"
        >
          <Navigation className="h-4 w-4" />
        </button>
        <button
          onClick={handleZoomIn}
          title="Zoom in"
          className="h-8 w-8 bg-white/95 rounded-xl shadow-md border border-[#F0E4E9] flex items-center justify-center font-bold text-[#54204E] hover:bg-[#FDF4F7] transition cursor-pointer text-base"
        >
          +
        </button>
        <button
          onClick={handleZoomOut}
          title="Zoom out"
          className="h-8 w-8 bg-white/95 rounded-xl shadow-md border border-[#F0E4E9] flex items-center justify-center font-bold text-[#54204E] hover:bg-[#FDF4F7] transition cursor-pointer text-base"
        >
          −
        </button>
      </div>
    </div>
  );
};
export default SafetyLeafletMap;
