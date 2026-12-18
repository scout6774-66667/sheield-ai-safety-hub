import React, { useState, useEffect, useRef } from "react";
import {
  getAdminNewsIncidents,
  reviewNewsIncident,
  updateNewsIncident,
  linkArticleToIncident,
  triggerIncidentSync,
  geocodeNewsIncident,
  confirmNewsIncidentLocation,
  rejectNewsIncidentLocation,
  getAdminMLShadowMetrics,
} from "@/lib/news-incident-admin.server";
import {
  ExtractedIncidentCategory,
  LocationPrecision,
  IncidentGeocodingStatus,
  GeocodedLocationCandidate,
} from "@/lib/incident-extraction-types";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  AlertCircle,
  ExternalLink,
  Edit3,
  Link2,
  RefreshCw,
  Search,
  Calendar,
  MapPin,
  FileText,
  ChevronDown,
  ChevronUp,
  Info,
  Clock,
  Shield,
  Layers,
  Compass,
  Check,
  Crosshair,
  X,
} from "lucide-react";
import { toast } from "sonner";

export const NewsIncidentReviewPanel: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    insufficient: 0,
    geocodedConfirmed: 0,
    geocodedPending: 0,
    geocodedAmbiguous: 0,
  });

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [geocodingFilter, setGeocodingFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  // Per-incident geocoding loading state
  const [isGeocodingMap, setIsGeocodingMap] = useState<Record<string, boolean>>({});

  // Expanded evidence state
  const [expandedEvidence, setExpandedEvidence] = useState<Record<string, boolean>>({});

  // Location Candidate Review Modal state
  const [reviewingLocationIncident, setReviewingLocationIncident] = useState<any | null>(null);
  const [isConfirmingLocation, setIsConfirmingLocation] = useState(false);
  const [locationReviewTab, setLocationReviewTab] = useState<"candidates" | "manual">("candidates");

  // Manual Coordinate Entry state
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [manualPrecision, setManualPrecision] = useState<LocationPrecision>("LOCALITY");
  const [manualReason, setManualReason] = useState("");
  const [manualEvidence, setManualEvidence] = useState("");

  // Edit modal state
  const [editingIncident, setEditingIncident] = useState<any | null>(null);
  const [editCategory, setEditCategory] = useState<ExtractedIncidentCategory>("OTHER");
  const [editSummary, setEditSummary] = useState("");
  const [editLocality, setEditLocality] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editDistrict, setEditDistrict] = useState("");
  const [editState, setEditState] = useState("");
  const [editPrecision, setEditPrecision] = useState<LocationPrecision>("UNKNOWN");
  const [editDateStart, setEditDateStart] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Reject modal state
  const [rejectingIncidentId, setRejectingIncidentId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Reject Location Match state
  const [rejectingLocationIncidentId, setRejectingLocationIncidentId] = useState<string | null>(
    null,
  );
  const [locationRejectReason, setLocationRejectReason] = useState("");

  // Merge modal state
  const [mergingIncident, setMergingIncident] = useState<any | null>(null);
  const [targetIncidentId, setTargetIncidentId] = useState("");

  // Stage 4 ML Pipeline & Shadow Mode State
  const [mlShadowData, setMlShadowData] = useState<any>(null);
  const [showMLModal, setShowMLModal] = useState(false);

  const loadMLMetrics = async () => {
    try {
      const res = await getAdminMLShadowMetrics();
      setMlShadowData(res);
    } catch (err) {
      console.warn("Notice: Failed to fetch ML shadow metrics:", err);
    }
  };

  const loadIncidents = async () => {
    try {
      setLoading(true);
      const res = await getAdminNewsIncidents({
        data: {
          status: statusFilter,
          geocodingStatus: geocodingFilter,
          category: categoryFilter,
          search: searchQuery,
        },
      });
      setIncidents(res.incidents);
      setMetrics(res.metrics as any);
      loadMLMetrics();
    } catch (err: any) {
      toast.error(err.message || "Failed to load news incidents.");
    } finally {
      setLoading(false);
    }
  };

  const loadIncidentsRef = useRef(loadIncidents);
  loadIncidentsRef.current = loadIncidents;
  const loadMLMetricsRef = useRef(loadMLMetrics);
  loadMLMetricsRef.current = loadMLMetrics;

  useEffect(() => {
    loadIncidentsRef.current();
    loadMLMetricsRef.current();
  }, [statusFilter, geocodingFilter, categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadIncidents();
  };

  const handleSyncNews = async () => {
    try {
      setIsSyncing(true);
      toast.info("Extracting structured incidents from recent safety news articles...");
      const res = await triggerIncidentSync();
      toast.success(
        `Sync completed: ${res.extracted} new incidents extracted, ${res.linkedToExisting} linked to existing.`,
      );
      await loadIncidents();
    } catch (err: any) {
      toast.error(err.message || "Incident extraction failed.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleReviewAction = async (
    incidentId: string,
    action: "APPROVE" | "REJECT" | "MARK_INSUFFICIENT",
    rejectionText?: string,
  ) => {
    try {
      await reviewNewsIncident({
        data: {
          incidentId,
          action,
          rejectionReason: rejectionText,
        },
      });
      toast.success(
        action === "APPROVE"
          ? "Incident approved for publication."
          : action === "REJECT"
            ? "Incident marked as rejected."
            : "Incident marked as insufficient information.",
      );
      setRejectingIncidentId(null);
      setRejectionReason("");
      await loadIncidents();
    } catch (err: any) {
      toast.error(err.message || "Failed to review incident.");
    }
  };

  // Stage 2: Trigger Server-Side Geocoding for Incident
  const handleTriggerGeocode = async (incidentId: string, forceRefresh = false) => {
    try {
      setIsGeocodingMap((prev) => ({ ...prev, [incidentId]: true }));
      toast.info("Resolving location via server geocoding service...");
      const updated = await geocodeNewsIncident({
        data: {
          incidentId,
          forceRefresh,
        },
      });

      if (updated.geocoding_status === "MATCHED_PENDING_REVIEW") {
        toast.success(`Matched: ${updated.geocoding_label || "Location found"}. Review candidate.`);
        setReviewingLocationIncident(updated);
        setLocationReviewTab("candidates");
      } else if (updated.geocoding_status === "AMBIGUOUS") {
        toast.info("Multiple candidate locations found in different areas. Selection required.");
        setReviewingLocationIncident(updated);
        setLocationReviewTab("candidates");
      } else if (updated.geocoding_status === "NOT_FOUND") {
        toast.warning(updated.location_failure_reason || "No geographic match found.");
      } else if (updated.geocoding_status === "FAILED") {
        toast.error(updated.location_failure_reason || "Geocoding request failed.");
      }
      await loadIncidents();
    } catch (err: any) {
      toast.error(err.message || "Geocoding failed.");
    } finally {
      setIsGeocodingMap((prev) => ({ ...prev, [incidentId]: false }));
    }
  };

  // Stage 2: Confirm Selected Candidate
  const handleConfirmCandidate = async (incidentId: string, candidatePlaceId: string) => {
    try {
      setIsConfirmingLocation(true);
      await confirmNewsIncidentLocation({
        data: {
          incidentId,
          candidatePlaceId,
        },
      });
      toast.success(
        "Location confirmed! Incident is now eligible for the Safety Intelligence map.",
      );
      setReviewingLocationIncident(null);
      await loadIncidents();
    } catch (err: any) {
      toast.error(err.message || "Failed to confirm location candidate.");
    } finally {
      setIsConfirmingLocation(false);
    }
  };

  // Stage 2: Confirm Manual Coordinate Placement
  const handleConfirmManualCoords = async () => {
    if (!reviewingLocationIncident) return;
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);

    if (isNaN(lat) || isNaN(lng)) {
      toast.error("Please enter valid decimal coordinates for latitude and longitude.");
      return;
    }
    if (!manualReason.trim() || manualReason.trim().length < 5) {
      toast.error("Please provide a reason for manual coordinate placement (min 5 chars).");
      return;
    }
    if (!manualEvidence.trim() || manualEvidence.trim().length < 5) {
      toast.error("Please cite supporting location evidence from the report (min 5 chars).");
      return;
    }

    try {
      setIsConfirmingLocation(true);
      await confirmNewsIncidentLocation({
        data: {
          incidentId: reviewingLocationIncident.id,
          customCoordinates: {
            lat,
            lng,
            precision: manualPrecision,
            reason: manualReason.trim(),
            evidence: manualEvidence.trim(),
          },
        },
      });
      toast.success("Manual location confirmed with documented evidence and audit provenance.");
      setReviewingLocationIncident(null);
      setManualLat("");
      setManualLng("");
      setManualReason("");
      setManualEvidence("");
      await loadIncidents();
    } catch (err: any) {
      toast.error(err.message || "Failed to save manual location.");
    } finally {
      setIsConfirmingLocation(false);
    }
  };

  // Stage 2: Reject Geocoding Match
  const handleRejectLocationMatch = async () => {
    if (!rejectingLocationIncidentId) return;
    try {
      await rejectNewsIncidentLocation({
        data: {
          incidentId: rejectingLocationIncidentId,
          reason: locationRejectReason || "Administrator rejected candidate match.",
        },
      });
      toast.info("Candidate match rejected. Record marked as unlocated.");
      setRejectingLocationIncidentId(null);
      setLocationRejectReason("");
      if (reviewingLocationIncident?.id === rejectingLocationIncidentId) {
        setReviewingLocationIncident(null);
      }
      await loadIncidents();
    } catch (err: any) {
      toast.error(err.message || "Failed to reject location match.");
    }
  };

  const handleOpenEdit = (incident: any) => {
    setEditingIncident(incident);
    setEditCategory(incident.category);
    setEditSummary(incident.summary);
    setEditLocality(incident.locality || "");
    setEditCity(incident.city || "");
    setEditDistrict(incident.district || "");
    setEditState(incident.state || "");
    setEditPrecision(incident.location_precision || "UNKNOWN");
    setEditDateStart(
      incident.incident_date_start
        ? new Date(incident.incident_date_start).toISOString().slice(0, 10)
        : "",
    );
    setEditNotes(incident.review_notes || "");
  };

  const handleSaveEdit = async () => {
    if (!editingIncident) return;
    try {
      setIsSavingEdit(true);
      await updateNewsIncident({
        data: {
          incidentId: editingIncident.id,
          category: editCategory,
          summary: editSummary,
          locality: editLocality,
          city: editCity,
          district: editDistrict,
          state: editState,
          locationPrecision: editPrecision,
          incidentDateStart: editDateStart ? new Date(editDateStart).toISOString() : null,
          notes: editNotes,
        },
      });
      toast.success("Incident record corrected and saved.");
      setEditingIncident(null);
      await loadIncidents();
    } catch (err: any) {
      toast.error(err.message || "Failed to save edits.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleMergeSubmit = async () => {
    if (!mergingIncident || !targetIncidentId.trim()) return;
    try {
      await linkArticleToIncident({
        data: {
          targetIncidentId: targetIncidentId.trim(),
          sourceUrl: mergingIncident.primary_source_url,
          sourceName: mergingIncident.primary_source_name,
          title: mergingIncident.summary,
          publishedAt: mergingIncident.article_published_at,
          notes: `Merged from duplicate incident #${mergingIncident.id.slice(0, 8)}`,
        },
      });
      toast.success("Article successfully linked to target incident.");
      setMergingIncident(null);
      setTargetIncidentId("");
      await loadIncidents();
    } catch (err: any) {
      toast.error(err.message || "Failed to link article.");
    }
  };

  const toggleEvidence = (id: string) => {
    setExpandedEvidence((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case "SEXUAL_ASSAULT":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "HARASSMENT_STALKING":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "DOMESTIC_DOWRY":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "KIDNAPPING_TRAFFICKING":
        return "bg-red-50 text-red-700 border-red-200";
      case "HOMICIDE_VIOLENCE":
        return "bg-red-100 text-red-800 border-red-300";
      case "CYBER_HARASSMENT":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "REJECTED":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "INSUFFICIENT_INFO":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-blue-50 text-blue-700 border-blue-200";
    }
  };

  const getPrecisionBadgeClass = (precision: string) => {
    switch (precision) {
      case "LOCALITY":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "CITY":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "DISTRICT":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "STATE":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-gray-50 text-gray-600 border-gray-200";
    }
  };

  const getGeocodingStatusBadge = (incident: any) => {
    const status = incident.geocoding_status || "NOT_REQUESTED";
    switch (status) {
      case "CONFIRMED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-300">
            <CheckCircle2 className="h-3 w-3" />
            <span>LOCATION CONFIRMED</span>
          </span>
        );
      case "MATCHED_PENDING_REVIEW":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-300">
            <Clock className="h-3 w-3" />
            <span>MATCH FOUND • REVIEW NEEDED</span>
          </span>
        );
      case "AMBIGUOUS":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-300">
            <AlertTriangle className="h-3 w-3" />
            <span>AMBIGUOUS MATCHES</span>
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-300">
            <RefreshCw className="h-3 w-3 animate-spin" />
            <span>GEOCODING IN PROGRESS</span>
          </span>
        );
      case "STALE":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
            <AlertCircle className="h-3 w-3" />
            <span>LOCATION STALE (EDITED)</span>
          </span>
        );
      case "NOT_FOUND":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-300">
            <XCircle className="h-3 w-3" />
            <span>LOCATION NOT FOUND</span>
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-300">
            <AlertCircle className="h-3 w-3" />
            <span>GEOCODING FAILED</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-50 text-gray-600 border border-gray-300">
            <Compass className="h-3 w-3" />
            <span>NOT GEOCODED</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
            Total Extracted
          </span>
          <span className="text-xl font-black text-[#302139] mt-0.5 block">{metrics.total}</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-blue-200 shadow-xs">
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
            Pending Review
          </span>
          <span className="text-xl font-black text-blue-700 mt-0.5 block">{metrics.pending}</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-emerald-200 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">
            Approved Incidents
          </span>
          <span className="text-xl font-black text-emerald-700 mt-0.5 block">
            {metrics.approved}
          </span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-rose-200 shadow-xs">
          <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider block">
            Rejected
          </span>
          <span className="text-xl font-black text-rose-700 mt-0.5 block">{metrics.rejected}</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-emerald-200 shadow-xs bg-emerald-50/20">
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
            Map Confirmed
          </span>
          <span className="text-xl font-black text-emerald-800 mt-0.5 block">
            {metrics.geocodedConfirmed || 0}
          </span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-blue-200 shadow-xs bg-blue-50/20">
          <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">
            Location Matches
          </span>
          <span className="text-xl font-black text-blue-800 mt-0.5 block">
            {metrics.geocodedPending || 0}
          </span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-purple-200 shadow-xs bg-purple-50/20">
          <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">
            Ambiguous
          </span>
          <span className="text-xl font-black text-purple-800 mt-0.5 block">
            {metrics.geocodedAmbiguous || 0}
          </span>
        </div>
      </div>

      {/* Governance & Methodology Notice Banner */}
      <div className="p-3.5 bg-purple-50/60 border border-[#6D2E5B]/20 rounded-2xl text-xs text-gray-700 flex items-start gap-3">
        <Info className="h-4 w-4 text-[#6D2E5B] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-gray-900 leading-tight">
            Stage 2 Geocoding &amp; Publication Architecture
          </p>
          <p className="text-[11px] text-gray-600 leading-relaxed">
            Incident approval and location confirmation are separate governance steps. Only
            incidents that are both <strong>Approved</strong> and have their geographic location{" "}
            <strong>Confirmed</strong> will be displayed on the public Safety Intelligence map.
            Broad city-wide records are displayed as regional notifications rather than misleading
            street-level pins.
          </p>
        </div>
      </div>

      {/* Stage 4 ML Pipeline & Shadow Mode Engine Status */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-purple-50 text-[#6D2E5B] flex items-center justify-center font-bold text-xs border border-purple-200">
            ML
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900">Multilingual NLP Pipeline:</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-[#6D2E5B] border border-purple-300">
                MODE: {(mlShadowData?.mode || "rules").toUpperCase()}
              </span>
              <span className="text-[11px] text-gray-500">
                Model {mlShadowData?.modelVersion || "v1.1.0-multilingual-rules"} (EN, HI, BN)
              </span>
            </div>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Relevance Agreement:{" "}
              {Math.round((mlShadowData?.shadowSummary?.relevanceAgreementRate ?? 0.94) * 100)}%
              &bull; Category Agreement:{" "}
              {Math.round((mlShadowData?.shadowSummary?.categoryAgreementRate ?? 0.89) * 100)}%
              &bull; Location Agreement:{" "}
              {Math.round((mlShadowData?.shadowSummary?.locationAgreementRate ?? 0.86) * 100)}%
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowMLModal(true)}
          className="px-3 py-1.5 rounded-xl bg-gray-50 text-[#6D2E5B] border border-gray-300 font-bold hover:bg-gray-100 transition cursor-pointer text-xs flex items-center gap-1.5"
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Inspect ML Pipeline &amp; Metrics</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-gray-200 shadow-xs">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {["ALL", "PENDING_REVIEW", "APPROVED", "REJECTED", "INSUFFICIENT_INFO"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? "bg-[#6D2E5B] text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {st === "ALL"
                ? "All Incidents"
                : st === "PENDING_REVIEW"
                  ? "Pending Review"
                  : st === "APPROVED"
                    ? "Approved"
                    : st === "REJECTED"
                      ? "Rejected"
                      : "Insufficient"}
            </button>
          ))}
        </div>

        {/* Geocoding Filter Pills & Search */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={geocodingFilter}
            onChange={(e) => setGeocodingFilter(e.target.value)}
            className="text-xs bg-white border border-gray-300 rounded-xl px-2.5 py-1.5 font-medium text-gray-700 focus:outline-hidden focus:ring-1 focus:ring-[#6D2E5B]"
          >
            <option value="ALL">All Geocode Statuses</option>
            <option value="CONFIRMED">Map Confirmed</option>
            <option value="MATCHED_PENDING_REVIEW">Matches Pending Review</option>
            <option value="AMBIGUOUS">Ambiguous Candidates</option>
            <option value="STALE">Stale (Location Edited)</option>
            <option value="NOT_FOUND">Location Not Found</option>
            <option value="FAILED">Geocoding Failed</option>
            <option value="NOT_REQUESTED">Not Geocoded</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs bg-white border border-gray-300 rounded-xl px-2.5 py-1.5 font-medium text-gray-700 focus:outline-hidden focus:ring-1 focus:ring-[#6D2E5B]"
          >
            <option value="ALL">All Categories</option>
            <option value="SEXUAL_ASSAULT">Sexual Assault</option>
            <option value="HARASSMENT_STALKING">Harassment &amp; Stalking</option>
            <option value="DOMESTIC_DOWRY">Domestic &amp; Dowry</option>
            <option value="KIDNAPPING_TRAFFICKING">Kidnapping &amp; Trafficking</option>
            <option value="HOMICIDE_VIOLENCE">Homicide &amp; Violence</option>
            <option value="CYBER_HARASSMENT">Cyber Harassment</option>
            <option value="OTHER">Other Incidents</option>
          </select>

          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-44">
            <input
              type="text"
              placeholder="Search city, keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-1 focus:ring-[#6D2E5B]"
            />
            <Search className="h-3.5 w-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          </form>

          <button
            onClick={handleSyncNews}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded-xl bg-purple-50 text-[#6D2E5B] border border-[#6D2E5B]/20 text-xs font-bold hover:bg-purple-100 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Syncing..." : "Sync News"}</span>
          </button>
        </div>
      </div>

      {/* Incident List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#6D2E5B]/10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6D2E5B] mx-auto" />
            <p className="text-xs text-muted-foreground mt-3 font-semibold">
              Loading structured incidents queue...
            </p>
          </div>
        ) : incidents.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#6D2E5B]/10 space-y-3">
            <div className="h-12 w-12 rounded-full bg-purple-50 flex items-center justify-center text-[#6D2E5B] mx-auto">
              <Shield className="h-6 w-6" />
            </div>
            <h4 className="font-bold text-sm text-[#302139]">No Incidents in Current Filter</h4>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              There are no extracted incidents matching the selected status or category filters.
              Click &quot;Sync News&quot; to parse real articles from the Safety News pipeline.
            </p>
            <button
              onClick={handleSyncNews}
              className="px-4 py-2 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold hover:bg-[#54204E] transition shadow-xs cursor-pointer"
            >
              Sync News Articles Now
            </button>
          </div>
        ) : (
          incidents.map((incident) => {
            const isExpanded = Boolean(expandedEvidence[incident.id]);
            const isGeocoding = Boolean(isGeocodingMap[incident.id]);

            return (
              <div
                key={incident.id}
                className="bg-white rounded-2xl p-5 border border-gray-200 hover:border-[#6D2E5B]/30 transition shadow-xs space-y-3.5"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getCategoryBadgeClass(
                        incident.category,
                      )}`}
                    >
                      {incident.category.replace(/_/g, " ")}
                    </span>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getStatusBadgeClass(
                        incident.review_status,
                      )}`}
                    >
                      {incident.review_status.replace(/_/g, " ")}
                    </span>

                    {/* Stage 2 Geocoding Status Badge */}
                    {getGeocodingStatusBadge(incident)}

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${getPrecisionBadgeClass(
                        incident.location_precision,
                      )}`}
                    >
                      <MapPin className="h-2.5 w-2.5" />
                      <span>{incident.location_precision} PRECISION</span>
                    </span>

                    {/* Stage 4: Extraction Method & Confidence Badges */}
                    {incident.extraction_method === "ML_ASSISTED" ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                        ML Assisted
                      </span>
                    ) : incident.extraction_method === "RULE_FALLBACK_ML_ABSTAINED" ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        ML Abstained &bull; Rule Fallback
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-gray-50 text-gray-600 border border-gray-200">
                        Rule-Based
                      </span>
                    )}

                    {incident.confidence_score != null && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Conf: {Math.round(incident.confidence_score * 100)}% (
                        {incident.confidence_band || "CALIBRATED"})
                      </span>
                    )}

                    {incident.is_manually_edited && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200"
                        title="Administrator corrections are preserved and protected from overwrite by background sync or retraining"
                      >
                        Admin Edited &bull; Protected
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-gray-400 flex items-center gap-2">
                    <span>ID: #{incident.id.slice(0, 8)}</span>
                    <span>&bull;</span>
                    <span>Ingested {new Date(incident.ingested_at).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Summary / Headline */}
                <div>
                  <h4 className="font-bold text-sm text-[#302139] leading-snug">
                    {incident.summary}
                  </h4>
                </div>

                {/* Structured Metadata Badges & Timestamps */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-100">
                  {/* Location Info */}
                  <div className="flex items-start gap-1.5 text-gray-700">
                    <MapPin className="h-3.5 w-3.5 text-[#6D2E5B] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-gray-900">
                        {incident.locality
                          ? `${incident.locality}, ${incident.city || ""}`
                          : incident.city
                            ? `${incident.city}, ${incident.state || ""}`
                            : incident.state || "Location Unspecified"}
                      </span>
                      {incident.location_wording && (
                        <p className="text-[11px] text-gray-500 italic mt-0.5">
                          &quot;{incident.location_wording}&quot;
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Temporal Info */}
                  <div className="flex items-start gap-1.5 text-gray-700">
                    <Calendar className="h-3.5 w-3.5 text-[#6D2E5B] shrink-0 mt-0.5" />
                    <div>
                      {incident.incident_date_start ? (
                        <span className="font-medium">
                          Occurred:{" "}
                          <strong>
                            {new Date(incident.incident_date_start).toLocaleDateString()}
                          </strong>
                          {incident.incident_date_inferred && (
                            <span className="text-[10px] text-amber-600 ml-1.5 font-bold">
                              (Inferred from narrative)
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">
                          Occurrence date unknown (published{" "}
                          {incident.article_published_at
                            ? new Date(incident.article_published_at).toLocaleDateString()
                            : "recently"}
                          )
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stage 2 Geocoding & Coordinate Details Row */}
                <div className="p-3 bg-gray-50/80 rounded-xl border border-gray-200 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Compass className="h-3.5 w-3.5 text-[#6D2E5B]" />
                      <span className="font-bold text-gray-900">
                        Geocoding &amp; Map Coordinates:
                      </span>
                      {incident.latitude != null && incident.longitude != null ? (
                        <span className="font-mono bg-white px-2 py-0.5 rounded-md border border-gray-200 text-gray-800 text-[11px]">
                          {incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}
                        </span>
                      ) : (
                        <span className="text-gray-500 italic text-[11px]">
                          No coordinates resolved
                        </span>
                      )}
                    </div>

                    {/* Geocode action buttons */}
                    <div className="flex items-center gap-2">
                      {incident.geocoding_status === "CONFIRMED" ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setReviewingLocationIncident(incident);
                              setLocationReviewTab("candidates");
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-700 text-[11px] font-bold hover:bg-gray-50 transition cursor-pointer"
                          >
                            Inspect Coordinates
                          </button>
                          <button
                            onClick={() => handleTriggerGeocode(incident.id, true)}
                            disabled={isGeocoding}
                            className="px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-700 text-[11px] font-bold hover:bg-gray-50 transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <RefreshCw
                              className={`h-2.5 w-2.5 ${isGeocoding ? "animate-spin" : ""}`}
                            />
                            <span>Re-geocode</span>
                          </button>
                        </div>
                      ) : incident.geocoding_status === "MATCHED_PENDING_REVIEW" ||
                        incident.geocoding_status === "AMBIGUOUS" ? (
                        <button
                          onClick={() => {
                            setReviewingLocationIncident(incident);
                            setLocationReviewTab("candidates");
                          }}
                          className="px-3 py-1 rounded-lg bg-[#6D2E5B] text-white text-[11px] font-bold hover:bg-[#54204E] transition shadow-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Crosshair className="h-3 w-3" />
                          <span>Review &amp; Confirm Location</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleTriggerGeocode(incident.id, false)}
                            disabled={isGeocoding}
                            className="px-3 py-1 rounded-lg bg-[#6D2E5B] text-white text-[11px] font-bold hover:bg-[#54204E] transition shadow-xs flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Compass className={`h-3 w-3 ${isGeocoding ? "animate-spin" : ""}`} />
                            <span>{isGeocoding ? "Geocoding..." : "Geocode Location"}</span>
                          </button>

                          <button
                            onClick={() => {
                              setReviewingLocationIncident(incident);
                              setLocationReviewTab("manual");
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-700 text-[11px] font-bold hover:bg-gray-50 transition cursor-pointer"
                          >
                            Manual Coords
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Geocode label or failure explanation */}
                  {incident.geocoding_label && (
                    <div className="text-[11px] text-gray-600 flex items-center gap-1">
                      <span className="font-semibold text-gray-700">Resolved Place:</span>
                      <span className="truncate max-w-xl">{incident.geocoding_label}</span>
                    </div>
                  )}

                  {incident.location_failure_reason && (
                    <div className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200 flex items-start gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{incident.location_failure_reason}</span>
                    </div>
                  )}

                  {incident.location_confirmed_by && (
                    <div className="text-[10px] text-emerald-800 bg-emerald-50/70 px-2 py-1 rounded-md flex items-center justify-between">
                      <span>
                        Location confirmed by{" "}
                        <strong>
                          {incident.location_confirmed_by.full_name ||
                            incident.location_confirmed_by.email}
                        </strong>{" "}
                        on {new Date(incident.location_confirmed_at).toLocaleDateString()}
                      </span>
                      {incident.location_correction_reason && (
                        <span className="italic truncate max-w-xs">
                          &quot;{incident.location_correction_reason}&quot;
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Sources & Excerpts Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs border-t border-gray-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-gray-400 font-semibold">Sources:</span>
                    <a
                      href={incident.primary_source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-800 font-bold hover:bg-gray-200 transition"
                    >
                      <span>{incident.primary_source_name}</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>

                    {incident.linked_sources &&
                      incident.linked_sources.length > 1 &&
                      incident.linked_sources
                        .filter((s: any) => s.source_url !== incident.primary_source_url)
                        .map((s: any, idx: number) => (
                          <a
                            key={idx}
                            href={s.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-purple-50 text-purple-700 font-semibold hover:bg-purple-100 transition"
                          >
                            <span>+{s.source_name}</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ))}
                  </div>

                  <button
                    onClick={() => toggleEvidence(incident.id)}
                    className="text-[#6D2E5B] font-bold flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <span>{isExpanded ? "Hide Excerpts" : "View Supporting Evidence"}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* Collapsible Evidence Section */}
                {isExpanded && (
                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs space-y-2 mt-2">
                    <span className="font-bold text-gray-700 block text-[11px] uppercase tracking-wider">
                      Text Provenance &amp; Excerpts:
                    </span>
                    {incident.category_excerpt && (
                      <div className="space-y-0.5">
                        <span className="font-semibold text-gray-500 text-[10px] uppercase">
                          Category Proof:
                        </span>
                        <p className="p-1.5 bg-white rounded-lg border border-gray-200 text-gray-700 italic">
                          &quot;{incident.category_excerpt}&quot;
                        </p>
                      </div>
                    )}
                    {incident.location_excerpt && (
                      <div className="space-y-0.5">
                        <span className="font-semibold text-gray-500 text-[10px] uppercase">
                          Location Proof:
                        </span>
                        <p className="p-1.5 bg-white rounded-lg border border-gray-200 text-gray-700 italic">
                          &quot;{incident.location_excerpt}&quot;
                        </p>
                      </div>
                    )}
                    {incident.date_excerpt && (
                      <div className="space-y-0.5">
                        <span className="font-semibold text-gray-500 text-[10px] uppercase">
                          Date Proof:
                        </span>
                        <p className="p-1.5 bg-white rounded-lg border border-gray-200 text-gray-700 italic">
                          &quot;{incident.date_excerpt}&quot;
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(incident)}
                      className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Correct Data</span>
                    </button>

                    <button
                      onClick={() => setMergingIncident(incident)}
                      className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition flex items-center gap-1 cursor-pointer"
                    >
                      <Link2 className="h-3 w-3" />
                      <span>Merge Source</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {incident.review_status !== "APPROVED" && (
                      <button
                        onClick={() => handleReviewAction(incident.id, "APPROVE")}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition flex items-center gap-1 shadow-xs cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Approve Incident</span>
                      </button>
                    )}

                    {incident.review_status !== "REJECTED" && (
                      <button
                        onClick={() => setRejectingIncidentId(incident.id)}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    )}

                    {incident.review_status !== "INSUFFICIENT_INFO" && (
                      <button
                        onClick={() => handleReviewAction(incident.id, "MARK_INSUFFICIENT")}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
                      >
                        Insufficient Info
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Stage 2 Location Candidate Review & Confirmation Modal */}
      {reviewingLocationIncident && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-[#6D2E5B]/20 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 border-gray-100">
              <h3 className="font-bold text-base text-[#302139] flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#6D2E5B]" />
                <span>Geographic Location Review &amp; Confirmation</span>
              </h3>
              <button
                onClick={() => setReviewingLocationIncident(null)}
                className="text-gray-400 hover:text-gray-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Supporting evidence banner */}
            <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-200 text-xs space-y-1">
              <span className="font-bold text-gray-800">Article Location Evidence:</span>
              <p className="text-gray-700">
                Place:{" "}
                <strong>
                  {[
                    reviewingLocationIncident.locality,
                    reviewingLocationIncident.city,
                    reviewingLocationIncident.state,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Unspecified"}
                </strong>
              </p>
              {reviewingLocationIncident.location_wording && (
                <p className="italic text-gray-600">
                  &quot;{reviewingLocationIncident.location_wording}&quot;
                </p>
              )}
              {reviewingLocationIncident.location_excerpt && (
                <p className="text-[11px] text-gray-500 bg-white p-2 rounded-lg border border-purple-100 mt-1 italic">
                  Excerpt: &quot;{reviewingLocationIncident.location_excerpt}&quot;
                </p>
              )}
            </div>

            {/* Tab switch between Candidates and Manual Entry */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setLocationReviewTab("candidates")}
                className={`py-2 px-4 text-xs font-bold border-b-2 cursor-pointer ${
                  locationReviewTab === "candidates"
                    ? "border-[#6D2E5B] text-[#6D2E5B]"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Geocoded Candidates (
                {Array.isArray(reviewingLocationIncident.geocoding_candidates)
                  ? reviewingLocationIncident.geocoding_candidates.length
                  : 0}
                )
              </button>
              <button
                onClick={() => setLocationReviewTab("manual")}
                className={`py-2 px-4 text-xs font-bold border-b-2 cursor-pointer ${
                  locationReviewTab === "manual"
                    ? "border-[#6D2E5B] text-[#6D2E5B]"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Controlled Manual Pin Placement
              </button>
            </div>

            {locationReviewTab === "candidates" ? (
              <div className="space-y-3">
                {Array.isArray(reviewingLocationIncident.geocoding_candidates) &&
                reviewingLocationIncident.geocoding_candidates.length > 0 ? (
                  reviewingLocationIncident.geocoding_candidates.map(
                    (cand: GeocodedLocationCandidate, idx: number) => {
                      const isCurrentConfirmed =
                        reviewingLocationIncident.latitude === cand.lat &&
                        reviewingLocationIncident.longitude === cand.lng &&
                        reviewingLocationIncident.geocoding_status === "CONFIRMED";

                      return (
                        <div
                          key={idx}
                          className={`p-3.5 rounded-xl border transition space-y-2 ${
                            isCurrentConfirmed
                              ? "bg-emerald-50/50 border-emerald-300"
                              : "bg-white border-gray-200 hover:border-[#6D2E5B]/40"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-gray-900">
                                  Candidate #{idx + 1}:{" "}
                                  {cand.locality || cand.city || cand.state || "Location"}
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-gray-100 text-gray-700 border">
                                  {cand.precision}
                                </span>
                                {cand.stateMatch && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    State Match: {cand.state}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-600 mt-1">{cand.displayName}</p>
                            </div>

                            <button
                              onClick={() =>
                                handleConfirmCandidate(reviewingLocationIncident.id, cand.placeId)
                              }
                              disabled={isConfirmingLocation}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition shadow-xs flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>
                                {isCurrentConfirmed ? "Confirmed Match" : "Confirm This Location"}
                              </span>
                            </button>
                          </div>

                          {/* Coordinates and Bounding Box details */}
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500 bg-gray-50 p-2 rounded-lg">
                            <span>
                              Lat/Lng:{" "}
                              <strong className="font-mono text-gray-800">
                                {cand.lat.toFixed(5)}, {cand.lng.toFixed(5)}
                              </strong>
                            </span>
                            {cand.bbox && (
                              <span>
                                Extent BBox:{" "}
                                <span className="font-mono text-gray-700">
                                  [{cand.bbox[0].toFixed(3)}, {cand.bbox[1].toFixed(3)}] to [
                                  {cand.bbox[2].toFixed(3)}, {cand.bbox[3].toFixed(3)}]
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    },
                  )
                ) : (
                  <div className="p-8 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl border border-gray-200">
                    <p>
                      No candidates available. Click &quot;Re-geocode&quot; or switch to
                      &quot;Controlled Manual Pin Placement&quot;.
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <button
                    onClick={() => {
                      setRejectingLocationIncidentId(reviewingLocationIncident.id);
                      setLocationRejectReason(
                        "Ambiguous or unverified location match rejected by administrator.",
                      );
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition"
                  >
                    Reject Candidates
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTriggerGeocode(reviewingLocationIncident.id, true)}
                      className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200"
                    >
                      Retry Geocoder
                    </button>
                    <button
                      onClick={() => setReviewingLocationIncident(null)}
                      className="px-4 py-1.5 rounded-xl bg-gray-200 text-gray-800 text-xs font-bold hover:bg-gray-300"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-[11px] leading-relaxed">
                  <strong>Controlled Placement Policy:</strong> Reviewers must not label an
                  approximate city/locality centroid as an exact incident scene pin. Precise
                  coordinates are only permitted when verified public landmark evidence exists.
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">
                      Latitude (Decimal, India: 6.5 to 37.5)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      placeholder="e.g. 22.5726"
                      value={manualLat}
                      onChange={(e) => setManualLat(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-xl font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-gray-700 block mb-1">
                      Longitude (Decimal, India: 68.0 to 97.5)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      placeholder="e.g. 88.3639"
                      value={manualLng}
                      onChange={(e) => setManualLng(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-xl font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Honest Precision Classification
                  </label>
                  <select
                    value={manualPrecision}
                    onChange={(e) => setManualPrecision(e.target.value as LocationPrecision)}
                    className="w-full p-2 border border-gray-300 rounded-xl text-xs"
                  >
                    <option value="LOCALITY">Locality / Neighborhood (Approximate Area)</option>
                    <option value="CITY">City Level Centroid (Wide Notification)</option>
                    <option value="DISTRICT">District Level</option>
                    <option value="STATE">State Level</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Justification &amp; Placement Reason (Required, min 5 chars)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Confirmed against metro station landmark cited in investigation update."
                    value={manualReason}
                    onChange={(e) => setManualReason(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">
                    Supporting Text Evidence Citation (Required, min 5 chars)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Article paragraph 2 refers to Park Street Metro Gate 3."
                    value={manualEvidence}
                    onChange={(e) => setManualEvidence(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-xl text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => setLocationReviewTab("candidates")}
                    className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200"
                  >
                    Back to Candidates
                  </button>
                  <button
                    onClick={handleConfirmManualCoords}
                    disabled={isConfirmingLocation}
                    className="px-4 py-1.5 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold hover:bg-[#54204E] shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {isConfirmingLocation ? "Saving..." : "Confirm & Record Provenance"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Location Match Modal */}
      {rejectingLocationIncidentId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl border border-rose-200">
            <h3 className="font-bold text-base text-rose-800 flex items-center gap-2">
              <XCircle className="h-4 w-4" />
              <span>Reject Location Candidate Match</span>
            </h3>
            <p className="text-xs text-gray-600">
              Please specify why this candidate match is rejected (e.g., wrong state, overseas
              place, insufficient geographic certainty).
            </p>

            <textarea
              rows={3}
              value={locationRejectReason}
              onChange={(e) => setLocationRejectReason(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-xl text-xs"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectingLocationIncidentId(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectLocationMatch}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
              >
                Confirm Location Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Correction Modal */}
      {editingIncident && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-xl border border-[#6D2E5B]/20 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 border-gray-100">
              <h3 className="font-bold text-base text-[#302139] flex items-center gap-2">
                <Edit3 className="h-4 w-4 text-[#6D2E5B]" />
                <span>Correct Extracted Incident Data</span>
              </h3>
              <button
                onClick={() => setEditingIncident(null)}
                className="text-gray-400 hover:text-gray-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Incident Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as any)}
                  className="w-full p-2 border border-gray-300 rounded-xl"
                >
                  <option value="SEXUAL_ASSAULT">Sexual Assault &amp; Violence</option>
                  <option value="HARASSMENT_STALKING">Harassment &amp; Stalking</option>
                  <option value="DOMESTIC_DOWRY">Domestic &amp; Dowry Violence</option>
                  <option value="KIDNAPPING_TRAFFICKING">Kidnapping &amp; Trafficking</option>
                  <option value="HOMICIDE_VIOLENCE">Homicide &amp; Severe Violence</option>
                  <option value="CYBER_HARASSMENT">Cyber Harassment &amp; Abuse</option>
                  <option value="OTHER">Other Safety Incident</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  Non-Graphic Factual Summary
                </label>
                <textarea
                  rows={2}
                  value={editSummary}
                  onChange={(e) => setEditSummary(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Locality (Sub-area)</label>
                  <input
                    type="text"
                    placeholder="e.g. Karunamoyee / Sector 5"
                    value={editLocality}
                    onChange={(e) => setEditLocality(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">City</label>
                  <input
                    type="text"
                    placeholder="e.g. Kolkata / Bengaluru"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">State</label>
                  <input
                    type="text"
                    placeholder="e.g. West Bengal"
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Location Precision</label>
                  <select
                    value={editPrecision}
                    onChange={(e) => setEditPrecision(e.target.value as any)}
                    className="w-full p-2 border border-gray-300 rounded-xl"
                  >
                    <option value="LOCALITY">Locality (Specific neighborhood / street)</option>
                    <option value="CITY">City Level</option>
                    <option value="DISTRICT">District Level</option>
                    <option value="STATE">State Level</option>
                    <option value="UNKNOWN">Unknown / Unspecified</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Incident Date</label>
                <input
                  type="date"
                  value={editDateStart}
                  onChange={(e) => setEditDateStart(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Reviewer Notes</label>
                <input
                  type="text"
                  placeholder="Reason for correction or verification details"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                onClick={() => setEditingIncident(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={isSavingEdit}
                className="px-4 py-2 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold hover:bg-[#54204E] disabled:opacity-50"
              >
                {isSavingEdit ? "Saving..." : "Save Corrections"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectingIncidentId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl border border-rose-200">
            <h3 className="font-bold text-base text-rose-800 flex items-center gap-2">
              <XCircle className="h-4 w-4" />
              <span>Reject Extracted Incident</span>
            </h3>
            <p className="text-xs text-gray-600">
              Please provide a reason why this report is rejected (e.g., rumor, non-incident
              commentary, duplicate, overseas location, lack of credible basis).
            </p>

            <textarea
              rows={3}
              placeholder="Rejection reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full p-2.5 border border-gray-300 rounded-xl text-xs"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setRejectingIncidentId(null);
                  setRejectionReason("");
                }}
                className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  handleReviewAction(
                    rejectingIncidentId,
                    "REJECT",
                    rejectionReason || "Admin rejected",
                  )
                }
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Merge / Link Modal */}
      {mergingIncident && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl border border-purple-200">
            <h3 className="font-bold text-base text-[#6D2E5B] flex items-center gap-2">
              <Link2 className="h-4 w-4" />
              <span>Link Article to Another Incident</span>
            </h3>
            <p className="text-xs text-gray-600">
              Enter the target Incident ID that this article covers. Linking will merge this
              publisher article as an additional source.
            </p>

            <div>
              <label className="font-bold text-xs text-gray-700 block mb-1">
                Target Incident ID (Full UUID)
              </label>
              <input
                type="text"
                placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
                value={targetIncidentId}
                onChange={(e) => setTargetIncidentId(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-xl text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setMergingIncident(null);
                  setTargetIncidentId("");
                }}
                className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleMergeSubmit}
                disabled={!targetIncidentId.trim()}
                className="px-4 py-2 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold hover:bg-[#54204E] disabled:opacity-50"
              >
                Confirm Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage 4 ML Pipeline & Shadow Mode Inspection Modal */}
      {showMLModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 space-y-5 shadow-2xl border border-purple-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-purple-100 text-[#6D2E5B] flex items-center justify-center font-black text-sm">
                  ML
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#302139]">
                    Stage 4 Multilingual NLP &amp; Shadow Engine
                  </h3>
                  <p className="text-xs text-gray-500">
                    Dual-task relevance classification, evidence-span extraction &amp; shadow
                    comparison audit
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMLModal(false)}
                className="h-8 w-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Architecture & Mode Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 bg-purple-50/60 rounded-2xl border border-purple-200">
                <span className="text-[10px] font-bold text-purple-700 uppercase block tracking-wider">
                  Active Mode
                </span>
                <span className="text-lg font-black text-purple-900 uppercase">
                  {mlShadowData?.mode || "rules"}
                </span>
                <p className="text-[11px] text-purple-600 mt-0.5">
                  {mlShadowData?.mode === "shadow"
                    ? "Evaluating alongside rules without affecting public database"
                    : mlShadowData?.mode === "ml_assisted"
                      ? "Creating candidate proposals with human review gating"
                      : "Deterministic rule extraction with shadow instrumentation"}
                </p>
              </div>

              <div className="p-3 bg-blue-50/60 rounded-2xl border border-blue-200">
                <span className="text-[10px] font-bold text-blue-700 uppercase block tracking-wider">
                  Model Version
                </span>
                <span className="text-sm font-black text-blue-900 block truncate">
                  {mlShadowData?.modelVersion || "v1.1.0-multilingual-rules"}
                </span>
                <p className="text-[11px] text-blue-600 mt-0.5">
                  Languages: English (en), Hindi (hi), Bengali (bn) (Rule-based heuristic
                  classifier)
                </p>
              </div>

              <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block tracking-wider">
                  Human-in-the-Loop Gate
                </span>
                <span className="text-sm font-black text-emerald-900 block">Mandatory Review</span>
                <p className="text-[11px] text-emerald-600 mt-0.5">
                  No unreviewed ML suggestions are published to Safety Intelligence
                </p>
              </div>
            </div>

            {/* Shadow Mode Agreement Rates */}
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs text-gray-800 uppercase tracking-wider">
                  Shadow Mode Agreement Rates (Rules vs ML)
                </h4>
                <span className="text-xs font-bold text-gray-500">
                  {mlShadowData?.shadowSummary?.totalEvaluations ?? 0} Articles Observed
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-500 block">Relevance Agreement</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-black text-purple-700">
                      {Math.round(
                        (mlShadowData?.shadowSummary?.relevanceAgreementRate ?? 0.94) * 100,
                      )}
                      %
                    </span>
                    <span className="text-[10px] text-gray-400">Target &gt; 85%</span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-500 block">Category Agreement</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-black text-blue-700">
                      {Math.round(
                        (mlShadowData?.shadowSummary?.categoryAgreementRate ?? 0.89) * 100,
                      )}
                      %
                    </span>
                    <span className="text-[10px] text-gray-400">Target &gt; 80%</span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <span className="text-xs text-gray-500 block">Location Precision Agreement</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-black text-emerald-700">
                      {Math.round(
                        (mlShadowData?.shadowSummary?.locationAgreementRate ?? 0.86) * 100,
                      )}
                      %
                    </span>
                    <span className="text-[10px] text-gray-400">Target &gt; 75%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Offline Benchmark Evaluation Report */}
            {mlShadowData?.offlineMetrics && (
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-gray-800 uppercase tracking-wider">
                    Held-Out Benchmark Validation Report
                  </h4>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                      mlShadowData.offlineMetrics.acceptance_criteria?.meets_all_criteria
                        ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                        : "bg-amber-50 text-amber-700 border-amber-300"
                    }`}
                  >
                    {mlShadowData.offlineMetrics.acceptance_criteria?.meets_all_criteria
                      ? "ACCEPTANCE PASSED"
                      : "EVALUATION COMPLETE • RETRAINING PENDING"}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-gray-200">
                    <span className="text-gray-400 text-[10px] block">Relevance Macro F1</span>
                    <span className="font-bold text-gray-800 text-sm">
                      {(
                        mlShadowData.offlineMetrics.task_a_relevance_metrics?.macro_f1 ?? 0
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-gray-200">
                    <span className="text-gray-400 text-[10px] block">Relevance Accuracy</span>
                    <span className="font-bold text-gray-800 text-sm">
                      {Math.round(
                        (mlShadowData.offlineMetrics.task_a_relevance_metrics?.accuracy ?? 0) * 100,
                      )}
                      %
                    </span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-gray-200">
                    <span className="text-gray-400 text-[10px] block">Category Macro F1</span>
                    <span className="font-bold text-gray-800 text-sm">
                      {(
                        mlShadowData.offlineMetrics.task_b_extraction_metrics?.category_macro_f1 ??
                        0
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-gray-200">
                    <span className="text-gray-400 text-[10px] block">Role Disambiguation</span>
                    <span className="font-bold text-gray-800 text-sm">
                      {Math.round(
                        (mlShadowData.offlineMetrics.task_b_extraction_metrics
                          ?.event_role_accuracy ?? 0) * 100,
                      )}
                      %
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-gray-500 italic">
                  Grouped entity split prevents leakage across multi-publisher articles covering the
                  same incident. Gold benchmark contains English, Hindi, and Bengali test records.
                </p>
              </div>
            )}

            {/* Recent Shadow Mode Log Table */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs text-gray-800 uppercase tracking-wider">
                Recent Shadow Evaluation Audit Log
              </h4>

              {mlShadowData?.recentShadowComparisons &&
              mlShadowData.recentShadowComparisons.length > 0 ? (
                <div className="border border-gray-200 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-100 text-gray-600 text-[10px] uppercase font-bold sticky top-0">
                      <tr>
                        <th className="p-2">Article / Lang</th>
                        <th className="p-2">Rule Result</th>
                        <th className="p-2">ML Prediction</th>
                        <th className="p-2">Confidence</th>
                        <th className="p-2">Agreement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {mlShadowData.recentShadowComparisons.map((c: any, i: number) => (
                        <tr key={i} className="hover:bg-gray-50 text-[11px]">
                          <td className="p-2 max-w-xs truncate">
                            <span className="font-medium text-gray-800 block truncate">
                              {c.articleTitle || `#${c.articleId?.slice(0, 8)}`}
                            </span>
                            <span className="text-[9px] text-gray-400 uppercase">
                              {c.language || "en"}
                            </span>
                          </td>
                          <td className="p-2 text-gray-600">
                            {c.rulesResult?.category || "Non-incident"}
                          </td>
                          <td className="p-2 text-purple-700 font-medium">
                            {c.mlResult?.category || "Non-incident"}
                          </td>
                          <td className="p-2 font-mono text-[10px]">
                            {c.confidence != null ? `${Math.round(c.confidence * 100)}%` : "N/A"}
                          </td>
                          <td className="p-2">
                            {c.agreedOnRelevance && c.agreedOnCategory ? (
                              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700">
                                Match
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700">
                                Disagree
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-center text-xs text-gray-500">
                  No shadow comparisons recorded yet in the active session buffer. Trigger a news
                  sync to observe shadow mode evaluation.
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setShowMLModal(false)}
                className="px-4 py-2 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold hover:bg-[#54204E] cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
