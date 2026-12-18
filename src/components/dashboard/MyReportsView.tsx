import React, { useState, useEffect } from "react";
import {
  FileText,
  AlertTriangle,
  Send,
  Sparkles,
  MapPin,
  Image,
  Clock,
  ShieldCheck,
  PlusCircle,
  CheckCircle2,
  History,
} from "lucide-react";
import { toast } from "sonner";
import {
  analyzeIncident,
  submitIncidentReport,
  getUserIncidentReports,
} from "@/lib/incident-nlp.server";

interface MyReportsViewProps {
  dbUser: any;
}

export function MyReportsView({ dbUser }: MyReportsViewProps) {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationName, setLocationName] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  // NLP Realtime Analysis State
  const [nlpAnalysis, setNlpAnalysis] = useState<any>(null);

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await getUserIncidentReports();
      setReports(data || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load your submitted reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      });
    }
  }, []);

  // Debounced NLP analysis as user writes description
  useEffect(() => {
    if (!description || description.trim().length < 5) {
      setNlpAnalysis(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await analyzeIncident({ data: { text: `${title} ${description}` } });
        setNlpAnalysis(res);
      } catch (err) {
        console.error(err);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [description, title]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !locationName.trim()) {
      toast.error("Please provide title, location, and description.");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitIncidentReport({
        data: {
          title: title.trim(),
          description: description.trim(),
          locationName: locationName.trim(),
          latitude: userCoords?.lat,
          longitude: userCoords?.lng,
          evidenceUrl: evidenceUrl || undefined,
          severity: nlpAnalysis?.suggestedSeverity,
          category: nlpAnalysis?.suggestedCategory,
        },
      });

      toast.success("Incident report submitted and queued for verification!");
      setTitle("");
      setDescription("");
      setEvidenceUrl("");
      setNlpAnalysis(null);
      loadReports();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#6D2E5B] to-[#9B3D7F] text-white rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            <FileText className="h-4 w-4" /> AI Incident Intelligence
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold">
            Report Safety Incident & Threat Telemetry
          </h2>
          <p className="text-white/80 text-sm mt-2 leading-relaxed">
            Report harassment, stalking, poor lighting, or road hazards. SHEield AI NLP evaluates
            threat urgency in real-time, tags key factors, and synchronizes with emergency response.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Submission Form */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-[#6D2E5B]/10 shadow-sm space-y-5">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <PlusCircle className="h-5 w-5 text-[#6D2E5B]" />
            <h3 className="text-base font-bold text-[#302139]">New Incident Report</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Incident Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#6D2E5B]"
                placeholder="e.g. Stalked near Central Metro station Exit 3"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Detailed Incident Description (with real-time AI NLP analysis)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={4}
                className="w-full text-xs p-3.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#6D2E5B]"
                placeholder="Describe what occurred, any perpetrators, vehicle descriptions, or immediate threats..."
              />
            </div>

            {/* Real-time AI NLP Analysis Card */}
            {nlpAnalysis && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 border border-purple-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#6D2E5B] flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4" /> Real-time AI NLP Evaluation
                  </span>
                  <span className="text-[10px] text-gray-500">
                    Confidence: {Math.round(nlpAnalysis.confidence * 100)}%
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      nlpAnalysis.suggestedSeverity === "CRITICAL"
                        ? "bg-rose-100 text-rose-800 border border-rose-300"
                        : nlpAnalysis.suggestedSeverity === "HIGH"
                          ? "bg-orange-100 text-orange-800 border border-orange-300"
                          : "bg-blue-100 text-blue-800 border border-blue-300"
                    }`}
                  >
                    Urgency: {nlpAnalysis.suggestedSeverity}
                  </span>

                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-gray-700 border border-gray-200">
                    Category: {nlpAnalysis.suggestedCategory}
                  </span>

                  {nlpAnalysis.threatKeywordsDetected.map((kw: string) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded-md text-[9px] font-mono bg-red-100 text-red-700"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>

                <p className="text-[11px] text-gray-600 leading-tight">{nlpAnalysis.summary}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Location / Landmark Name
                </label>
                <input
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#6D2E5B]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Evidence URL / Cloud Attachment Link (Optional)
                </label>
                <input
                  type="url"
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#6D2E5B]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-[#6D2E5B] text-white font-bold rounded-xl text-xs hover:bg-[#582449] transition flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? "Submitting Report..." : "Submit Confidential Report"}
            </button>
          </form>
        </div>

        {/* Info & Safety Policy Card */}
        <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
              Reporting Guidelines
            </span>

            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 text-xs space-y-2 text-gray-600">
              <p>
                <strong>Confidentiality:</strong> Your identity is strictly shielded. Community
                members see only verified details without exposing personal identifiers.
              </p>
              <p>
                <strong>Verification:</strong> Peer members and government liaisons verify reported
                incidents before updating the live safety heat index.
              </p>
              <p>
                <strong>Immediate Threat:</strong> If you are in active danger right now, switch to{" "}
                <strong>SOS Emergency</strong> immediately.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFF9F6] border border-[#6D2E5B]/15 text-center">
            <ShieldCheck className="h-8 w-8 text-[#6D2E5B] mx-auto mb-2" />
            <span className="text-xs font-bold text-[#302139] block">
              End-to-End Cryptographic Audit
            </span>
            <span className="text-[11px] text-muted-foreground block mt-1">
              Every submission is timestamped and secured against retroactive tampering.
            </span>
          </div>
        </div>
      </div>

      {/* Submitted Reports History */}
      <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-[#302139] mb-4">
          <History className="h-4 w-4 text-[#6D2E5B]" /> Your Incident Submissions ({reports.length}
          )
        </div>

        {reports.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF9F6] text-[#817180] font-semibold border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Title & Details</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4">
                      <span className="font-bold text-[#302139] block">{r.title}</span>
                      <span className="text-[11px] text-gray-500 line-clamp-1">
                        {r.description}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-700">{r.category}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.severity === "CRITICAL"
                            ? "bg-rose-100 text-rose-700"
                            : r.severity === "HIGH"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {r.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{r.location_name || "Kolkata"}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === "VERIFIED"
                            ? "bg-emerald-50 text-emerald-700"
                            : r.status === "RESOLVED"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400">
                      {new Date(r.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic py-4">
            You have not submitted any reports yet.
          </p>
        )}
      </div>
    </div>
  );
}
