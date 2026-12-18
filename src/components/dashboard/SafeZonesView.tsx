import React, { useState, useEffect, useCallback } from "react";
import {
  MapPin,
  Search,
  Phone,
  Shield,
  HeartPulse,
  Home,
  Pill,
  Sparkles,
  ExternalLink,
  Navigation,
  Clock,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import { getSafeZones } from "@/lib/safe-zones.server";

const CATEGORIES = [
  { id: "ALL", label: "All Safe Zones", icon: Sparkles },
  { id: "POLICE_STATION", label: "Police Stations", icon: Shield },
  { id: "HOSPITAL", label: "Hospitals & Trauma", icon: HeartPulse },
  { id: "WOMENS_SHELTER", label: "Women's Shelters", icon: Home },
  { id: "PHARMACY", label: "24/7 Pharmacies", icon: Pill },
  { id: "SAFE_HAVEN", label: "Transit Havens", icon: MapPin },
];

export function SafeZonesView() {
  const [facilities, setFacilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>({
    lat: 22.5726,
    lng: 88.3639,
  });

  const loadFacilities = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getSafeZones({
        data: {
          category: selectedCategory,
          search: searchQuery.trim(),
          userLat: userCoords.lat,
          userLng: userCoords.lng,
        },
      });
      setFacilities(data);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load safe zones.");
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchQuery, userCoords]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        () => {
          // keep defaults
        },
      );
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadFacilities();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadFacilities]);

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case "POLICE_STATION":
        return { label: "Police Station", bg: "bg-blue-50 text-blue-700 border-blue-200" };
      case "HOSPITAL":
        return { label: "Hospital", bg: "bg-rose-50 text-rose-700 border-rose-200" };
      case "WOMENS_SHELTER":
        return { label: "Women's Shelter", bg: "bg-purple-50 text-purple-700 border-purple-200" };
      case "PHARMACY":
        return { label: "24/7 Pharmacy", bg: "bg-emerald-50 text-emerald-700 border-emerald-200" };
      case "SAFE_HAVEN":
        return { label: "Safe Haven", bg: "bg-amber-50 text-amber-700 border-amber-200" };
      default:
        return { label: cat, bg: "bg-gray-50 text-gray-700 border-gray-200" };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#6D2E5B] to-[#9B3D7F] text-white rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            <Shield className="h-4 w-4" /> Non-Map Safe Zone Directory
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold">
            Verified Safe Facilities & Crisis Havens
          </h2>
          <p className="text-white/80 text-sm mt-2 leading-relaxed">
            Directly browse nearest vetted police stations, round-the-clock emergency medical
            centers, women's crisis shelters, and transit posts sorted strictly by real proximity.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#6D2E5B]/10 shadow-sm space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="h-4 w-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by facility name, landmark, or street address..."
            className="w-full pl-11 pr-4 py-3 bg-[#FFF9F6] rounded-2xl text-xs border border-gray-200 focus:outline-none focus:border-[#6D2E5B] text-gray-800"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? "bg-[#6D2E5B] text-white shadow-xs"
                    : "bg-gray-100/80 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Facilities Cards Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 text-[#6D2E5B]">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#6D2E5B]" />
          <p className="mt-4 text-sm font-medium">Locating nearest verified safe zones...</p>
        </div>
      ) : facilities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {facilities.map((fac) => {
            const badge = getCategoryBadge(fac.category);
            return (
              <div
                key={fac.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-[#6D2E5B]/10 shadow-sm flex flex-col justify-between hover:shadow-md transition space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}
                    >
                      {badge.label}
                    </span>
                    <span className="text-xs font-extrabold text-[#6D2E5B] bg-[#FFF9F6] border border-[#6D2E5B]/15 px-2.5 py-0.5 rounded-full">
                      {fac.distanceKm} km away
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-[#302139] leading-snug">{fac.name}</h3>

                  <div className="flex items-start gap-1.5 text-xs text-gray-600 mt-2">
                    <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{fac.address}</span>
                  </div>

                  {fac.notes && (
                    <div className="mt-3 p-2.5 rounded-xl bg-gray-50 text-[11px] text-gray-600 border border-gray-100">
                      <strong>Capability:</strong> {fac.notes}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                    <Clock className="h-3.5 w-3.5" /> {fac.operating_hours}
                  </div>

                  <a
                    href={`tel:${fac.contact_phone}`}
                    className="px-3.5 py-1.5 bg-[#6D2E5B] text-white rounded-xl text-xs font-bold hover:bg-[#582449] transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call {fac.contact_phone}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#6D2E5B]/10">
          <Shield className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-700">No safe facilities found</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Try adjusting your search query or selecting "All Safe Zones".
          </p>
        </div>
      )}
    </div>
  );
}
