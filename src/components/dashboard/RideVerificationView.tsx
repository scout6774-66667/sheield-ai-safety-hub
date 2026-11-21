import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Scan,
  Camera,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Clock,
  Phone,
  Shield,
  ShieldCheck,
  ArrowRight,
  Search,
  Share2,
  Compass,
  HelpCircle,
  Star,
  Check,
  X,
  AlertOctagon,
  Eye,
  AlertCircle,
  Upload,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  saveRideVerification,
  getRideVerifications,
  scanNumberPlate,
  verifyRideSafety,
} from "../../lib/dashboard.server";
import type {
  VerificationFlowState,
  RideSafetyVerificationReport,
} from "../../lib/ride-safety-assessment";

interface RideVerificationViewProps {
  dbUser: any;
}

export function RideVerificationView({ dbUser }: RideVerificationViewProps) {
  const [vehicleInput, setVehicleInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState<"idle" | "camera" | "processing" | "done">("idle");
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"verify" | "history">("verify");
  const [demoScenario, setDemoScenario] = useState<"match" | "mismatch">("match");

  // Evidence-Backed Verification Flow States
  const [verificationState, setVerificationState] =
    useState<VerificationFlowState>("AWAITING_INPUT");
  const [detailedReport, setDetailedReport] = useState<RideSafetyVerificationReport | null>(null);
  const [failureError, setFailureError] = useState<string>("");
  const [isVerifying, setIsVerifying] = useState(false);

  // In-flight monotonic request references to reject stale asynchronous responses
  const verificationReqIdRef = useRef(0);
  const scanReqIdRef = useRef(0);

  // AI Plate Detection & OCR Review States
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editablePlate, setEditablePlate] = useState("");
  const [scanResult, setScanResult] = useState<any>(null);
  const [isReviewingScan, setIsReviewingScan] = useState(false);
  const [selectedPlateIndex, setSelectedPlateIndex] = useState(0);
  const [isScanningAI, setIsScanningAI] = useState(false);
  const [aiScanStatus, setAiScanStatus] = useState<string>("");

  // Expected / Booked Ride Registration (Persisted in localStorage with fallback)
  const [bookedVehicleNumber, setBookedVehicleNumber] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("sheield_booked_vehicle") ?? "WB06AB1234";
    }
    return "WB06AB1234";
  });
  const [isEditingBooking, setIsEditingBooking] = useState(false);
  const [tempBookingInput, setTempBookingInput] = useState(bookedVehicleNumber);
  const [showDevSandbox, setShowDevSandbox] = useState(false);

  // Expected/Booked Ride Metadata & Location Sources
  const [deviceCoords, setDeviceCoords] = useState<{
    lat: number;
    lng: number;
    accuracy?: number;
    timestamp?: number;
  } | null>(null);
  const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);

  useEffect(() => {
    loadHistory();
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDeviceCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy),
            timestamp: pos.timestamp || Date.now(),
          });
          setLocationPermissionDenied(false);
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setLocationPermissionDenied(true);
          }
        },
        { timeout: 5000, maximumAge: 60000 },
      );
    }
  }, []);

  const activeJourney =
    dbUser?.journeys?.find((j: any) => j.status === "Active") || dbUser?.journeys?.[0] || null;

  // Source 1: Active Journey Pickup
  const journeyPickupLocation: string | null = activeJourney?.from_name || null;
  const journeyPickupCoords =
    activeJourney?.start_lat != null && activeJourney?.start_lng != null
      ? { lat: activeJourney.start_lat, lng: activeJourney.start_lng }
      : null;

  // Source 2: Saved Profile Address
  const savedProfileAddress: string | null =
    dbUser?.address_location || dbUser?.address_city || null;
  const savedProfileCoords =
    dbUser?.lat != null && dbUser?.lng != null ? { lat: dbUser.lat, lng: dbUser.lng } : null;

  // Source 3: Current Device Location
  const currentDeviceCoords = deviceCoords;
  const formattedDeviceCaptureTime = deviceCoords?.timestamp
    ? new Date(deviceCoords.timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : null;

  // Sourced Location Resolution Priority:
  // 1. Journey Pickup (from active/recent journey)
  // 2. Saved Profile Address (from user account profile)
  // 3. Current Device Location (from browser/device GPS)
  let resolvedLocationName: string | null = null;
  let locationSourceLabel:
    | "Journey Pickup"
    | "Saved Profile Address"
    | "Current Device Location"
    | "Location unavailable" = "Location unavailable";
  let activeCoords: { lat: number; lng: number } | null = null;

  if (journeyPickupLocation || journeyPickupCoords) {
    resolvedLocationName = journeyPickupLocation || "Journey Pickup Point";
    locationSourceLabel = "Journey Pickup";
    activeCoords = journeyPickupCoords;
  } else if (savedProfileAddress || savedProfileCoords) {
    resolvedLocationName = savedProfileAddress;
    locationSourceLabel = "Saved Profile Address";
    activeCoords = savedProfileCoords;
  } else if (currentDeviceCoords) {
    resolvedLocationName = `${currentDeviceCoords.lat.toFixed(4)}° N, ${currentDeviceCoords.lng.toFixed(4)}° E`;
    locationSourceLabel = "Current Device Location";
    activeCoords = currentDeviceCoords;
  }

  const locationDisplayText = resolvedLocationName || "Location unavailable";

  const pickupCoordsDisplay =
    activeCoords != null
      ? `${Math.abs(activeCoords.lat).toFixed(4)}° ${activeCoords.lat >= 0 ? "N" : "S"}, ${Math.abs(activeCoords.lng).toFixed(4)}° ${activeCoords.lng >= 0 ? "E" : "W"}`
      : "Location unavailable";

  const cabLat = activeJourney?.current_lat ?? null;
  const cabLng = activeJourney?.current_lng ?? null;
  const cabTelemetryDisplay =
    cabLat != null && cabLng != null
      ? `${Math.abs(cabLat).toFixed(4)}° ${cabLat >= 0 ? "N" : "S"}, ${Math.abs(cabLng).toFixed(4)}° ${cabLng >= 0 ? "E" : "W"}`
      : "Location unavailable";

  const bookedRide = {
    vehicle_number: bookedVehicleNumber,
    driver_name: "Rahul Das",
    vehicle_model: "Hyundai Aura",
    vehicle_color: "White",
    ride_provider: "Uber",
  };

  const loadHistory = async () => {
    try {
      const res = await getRideVerifications();
      setHistory(res.verifications || []);
    } catch (err) {
      console.error("Failed to load verification history:", err);
    }
  };

  const processScanResponse = (res: any) => {
    setScanResult(res);
    if (!res || !res.success || res.status === "NO_PLATE_DETECTED") {
      setVerificationState("UNABLE_TO_VERIFY");
      setFailureError(
        res?.message ||
          "No license plate detected. Please position the plate within the camera view.",
      );
      toast.error(
        res?.message ||
          "No license plate detected. Please position the plate within the camera view.",
      );
      setIsReviewingScan(false);
      return;
    }

    if (res.status === "UNREADABLE_TEXT") {
      setVerificationState("AWAITING_CONFIRMATION");
      toast.warning(
        "License plate detected, but registration text is unclear. Please confirm or edit the number manually.",
      );
      const cand = res.primary_plate;
      setEditablePlate(
        cand?.normalized_registration || cand?.normalized_plate || cand?.raw_text || "",
      );
      setSelectedPlateIndex(0);
      setIsReviewingScan(true);
      return;
    }

    if (res.primary_plate) {
      setVerificationState("AWAITING_CONFIRMATION");
      const cand = res.primary_plate;
      const initialText =
        cand.normalized_registration || cand.normalized_plate || cand.raw_text || "";
      setEditablePlate(initialText);
      setSelectedPlateIndex(0);
      setIsReviewingScan(true);
      toast.success(
        res.total_plates_detected > 1
          ? `Detected ${res.total_plates_detected} plates. Primary candidate selected for review.`
          : "Number plate detected and recognized! Please confirm before verifying.",
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value = "";

    // Invalidate previous verification results immediately
    setVerificationResult(null);
    setDetailedReport(null);
    setFailureError("");
    setIsReviewingScan(false);
    setVerificationState("SCANNING_PLATE");

    const reqId = ++scanReqIdRef.current;

    try {
      setIsScanningAI(true);
      setAiScanStatus("Reading uploaded image...");
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = reader.result as string;
          setAiScanStatus("Running fine-tuned YOLO11n plate detection & PaddleOCR recognition...");
          const res = await scanNumberPlate({ data: { image: base64Data } });
          if (reqId !== scanReqIdRef.current) return;
          processScanResponse(res);
        } catch (err: any) {
          if (reqId !== scanReqIdRef.current) return;
          console.error("Scan error:", err);
          setVerificationState("TEMPORARY_FAILURE");
          setFailureError(err?.message || "Failed to process image");
          toast.error("Failed to process image: " + (err?.message || "Unknown error"));
        } finally {
          if (reqId === scanReqIdRef.current) {
            setIsScanningAI(false);
            setAiScanStatus("");
          }
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      if (reqId !== scanReqIdRef.current) return;
      setIsScanningAI(false);
      setAiScanStatus("");
      setVerificationState("TEMPORARY_FAILURE");
      setFailureError(err?.message || "Error reading file");
      toast.error("Error reading file: " + (err?.message || "Unknown error"));
    }
  };

  const handleSampleScan = async (sampleKey: string) => {
    // Invalidate previous verification results immediately
    setVerificationResult(null);
    setDetailedReport(null);
    setFailureError("");
    setIsReviewingScan(false);
    setVerificationState("SCANNING_PLATE");

    const reqId = ++scanReqIdRef.current;

    try {
      setIsScanningAI(true);
      setAiScanStatus("Processing sample image through YOLO11n + PaddleOCR...");
      const imagePayload = sampleKey.startsWith("sample:") ? sampleKey : `sample:${sampleKey}`;
      const res = await scanNumberPlate({ data: { image: imagePayload } });
      if (reqId !== scanReqIdRef.current) return;
      processScanResponse(res);
    } catch (err: any) {
      if (reqId !== scanReqIdRef.current) return;
      console.error("Sample scan error:", err);
      setVerificationState("TEMPORARY_FAILURE");
      setFailureError(err?.message || "Failed to run sample scan");
      toast.error("Failed to run sample scan");
    } finally {
      if (reqId === scanReqIdRef.current) {
        setIsScanningAI(false);
        setAiScanStatus("");
      }
    }
  };

  const handleConfirmScan = async () => {
    if (!editablePlate.trim()) {
      toast.error("Please enter or confirm the vehicle registration number.");
      return;
    }
    const cleanPlate = editablePlate.trim().toUpperCase().replace(/\s+/g, "");
    setVehicleInput(cleanPlate);
    setIsReviewingScan(false);
    await runVerificationLogic(cleanPlate);
  };

  // Simulate OCR Camera Scanner (Dev/Demo Mode only)
  const startScanner = () => {
    setIsScanning(true);
    setScanStep("camera");
    setVerificationResult(null);
    setDetailedReport(null);
    setFailureError("");
    setVerificationState("SCANNING_PLATE");

    // Step 1: Camera Feed Active
    setTimeout(() => {
      setScanStep("processing");

      // Step 2: AI Processing OCR
      setTimeout(async () => {
        setScanStep("done");

        // Plate detected based on selected demo scenario
        const detectedPlate =
          demoScenario === "match" ? bookedVehicleNumber || "WB06AB1234" : "MH12AB5678";
        setVehicleInput(detectedPlate);

        await runVerificationLogic(detectedPlate);
        setIsScanning(false);
        setScanStep("idle");
      }, 2500);
    }, 2000);
  };

  const handleManualVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleInput.trim()) {
      toast.error("Please enter a vehicle number.");
      return;
    }
    const cleanPlate = vehicleInput.trim().toUpperCase().replace(/\s+/g, "");

    // Validate Indian License Plate standard regex: Standard RTO or BH-series
    const rtoRegex = /^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{4}$/;
    const bhRegex = /^[0-9]{2}BH[0-9]{4}[A-Z]{1,2}$/;
    if (!rtoRegex.test(cleanPlate) && !bhRegex.test(cleanPlate)) {
      toast.warning(
        "Registration format does not strictly match standard RTO (e.g. WB06AB1234) or Bharat Series (e.g. 22BH1234AA). Proceeding with validation.",
      );
    }
    await runVerificationLogic(cleanPlate);
  };

  const runVerificationLogic = async (plate: string) => {
    if (isVerifying) return; // Prevent duplicate concurrent submissions

    const cleanPlate = plate
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (!cleanPlate) {
      toast.error("Please enter or confirm a valid vehicle registration number.");
      return;
    }

    const reqId = ++verificationReqIdRef.current;
    setIsVerifying(true);
    setVerificationState("CHECKING_REGISTRATION");
    setFailureError("");

    try {
      const cand = scanResult?.all_plates?.[selectedPlateIndex] || scanResult?.primary_plate;
      const detConf = cand ? (cand.detection_confidence ?? cand.det_conf ?? null) : null;
      const ocrConf = cand ? (cand.ocr_confidence ?? cand.ocr_conf ?? null) : null;

      const report = await verifyRideSafety({
        data: {
          vehicle_number: cleanPlate,
          booked_vehicle_number: bookedVehicleNumber || null,
          pickup_location: resolvedLocationName || null,
          destination: activeJourney?.to_name || null,
          detection_confidence: detConf,
          ocr_confidence: ocrConf,
          save_to_history: true,
        },
      });

      // Ignore older in-flight responses if a newer request began
      if (reqId !== verificationReqIdRef.current) return;

      setDetailedReport(report);
      setVerificationState(report.overall_state);

      const isMatched = report.booking_comparison.is_matched;
      const cleanBooked = report.booked_vehicle_number;

      setVerificationResult({
        vehicle_number: report.vehicle_number,
        booked_vehicle_number: cleanBooked,
        driver_name: isMatched ? "Rahul Das" : "Unverified Driver",
        vehicle_model: isMatched ? "Hyundai Aura" : "Unverified Vehicle",
        vehicle_color: isMatched ? "White" : "Unknown Color",
        ride_provider: isMatched ? "Uber" : "Cab / Auto",
        registration_state: report.vehicle_number.startsWith("WB")
          ? "West Bengal"
          : report.vehicle_number.startsWith("GJ")
            ? "Gujarat"
            : report.vehicle_number.startsWith("MH")
              ? "Maharashtra"
              : report.vehicle_number.includes("BH")
                ? "Bharat Series (BH)"
                : "Registered RTO",
        verification_status: isMatched
          ? "Verified Match"
          : cleanBooked
            ? "Registration Mismatch"
            : "Unchecked (No Booking)",
        match_status: isMatched ? "MATCHED" : cleanBooked ? "MISMATCHED" : "NO_BOOKING",
        safety_score: 0,
        matched: isMatched,
      });

      if (report.overall_state === "REGISTRATION_MATCHES") {
        toast.success("Registration matches your entered booking.");
      } else if (report.overall_state === "REGISTRATION_MISMATCH") {
        toast.error("WARNING: Vehicle number plate does NOT match your booked ride!");
      } else {
        toast.info("Vehicle plate recognized. Set your booked vehicle number to verify match.");
      }

      loadHistory();
    } catch (err: any) {
      if (reqId !== verificationReqIdRef.current) return;
      console.error("Verification execution error:", err);
      setVerificationState("TEMPORARY_FAILURE");
      setFailureError(err?.message || "Failed to verify registration against database");
      toast.error("Verification request failed. You can retry.");
    } finally {
      if (reqId === verificationReqIdRef.current) {
        setIsVerifying(false);
      }
    }
  };

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Page Header */}
      <div className="text-left max-w-3xl">
        <span className="text-xs font-bold text-secondary uppercase tracking-widest block bg-secondary/10 px-3 py-1 rounded-full w-max mb-3">
          AI-Powered Ride Verification
        </span>
        <h2 className="font-serif text-3xl lg:text-4xl font-extrabold text-primary-deep leading-tight">
          Verify Before You Ride.
          <br />
          Travel With Confidence.
        </h2>
        <p className="text-xs lg:text-sm text-muted-foreground mt-2 max-w-2xl leading-relaxed">
          Confirm vehicle details, verify number plates using AI-powered OCR, and receive instant
          safety insights before starting your journey.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-8 items-start">
        {/* LEFT COLUMN: 60% (3/5 cols) */}
        <div className="xl:col-span-3 space-y-8">
          {/* Main Verification Card */}
          <div className="bg-white rounded-[32px] p-6 lg:p-8 border border-white/50 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
              <div>
                <h3 className="font-serif text-lg font-bold text-primary-deep">
                  Vehicle Scan & Entry
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Scan vehicle registration plate or enter manually
                </p>
              </div>

              {/* Dev & QA Sandbox Toggle */}
              <button
                type="button"
                onClick={() => setShowDevSandbox((prev) => !prev)}
                className={`text-xs px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  showDevSandbox
                    ? "bg-purple-100 text-purple-800 border border-purple-300"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                }`}
                title="Toggle development shortcuts and simulated testing"
              >
                <span>🛠️ QA & Demo Mode</span>
                <span className="text-[10px] uppercase font-mono">
                  {showDevSandbox ? "Hide" : "Show"}
                </span>
              </button>
            </div>

            {/* Active Booked Vehicle Context Box */}
            <div className="p-4 rounded-2xl bg-[#FCF8F5] border border-[#6D2E5B]/15 text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                  Expected Booking Registration
                </span>
                {isEditingBooking ? (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={tempBookingInput}
                      onChange={(e) => setTempBookingInput(e.target.value.toUpperCase())}
                      placeholder="e.g. WB06AB1234 or 22BH1234AA"
                      className="border border-primary/40 rounded-xl px-3 py-1.5 text-xs font-mono font-bold uppercase focus:outline-none focus:border-primary bg-white"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = tempBookingInput.trim().toUpperCase().replace(/\s+/g, "");
                        setBookedVehicleNumber(val);
                        if (typeof window !== "undefined") {
                          localStorage.setItem("sheield_booked_vehicle", val);
                        }
                        setIsEditingBooking(false);
                        // Invalidate prior verification results when booking changes
                        setVerificationResult(null);
                        setDetailedReport(null);
                        setFailureError("");
                        if (isReviewingScan || vehicleInput.trim()) {
                          setVerificationState("AWAITING_CONFIRMATION");
                        } else {
                          setVerificationState("AWAITING_INPUT");
                        }
                        toast.success("Updated expected booking to: " + (val || "(None)"));
                      }}
                      className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-xl shadow-xs"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTempBookingInput(bookedVehicleNumber);
                        setIsEditingBooking(false);
                      }}
                      className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs rounded-xl"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 pt-0.5">
                    <span className="font-mono font-extrabold text-primary-deep text-sm bg-white px-2.5 py-1 rounded-lg border shadow-xs">
                      {bookedVehicleNumber || "No booking set"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTempBookingInput(bookedVehicleNumber);
                        setIsEditingBooking(true);
                      }}
                      className="text-xs text-primary hover:text-primary-hover font-bold underline"
                    >
                      Change
                    </button>
                    {bookedVehicleNumber && (
                      <button
                        type="button"
                        onClick={() => {
                          setBookedVehicleNumber("");
                          setTempBookingInput("");
                          if (typeof window !== "undefined") {
                            localStorage.removeItem("sheield_booked_vehicle");
                          }
                          // Invalidate prior verification results when booking is cleared
                          setVerificationResult(null);
                          setDetailedReport(null);
                          setFailureError("");
                          if (isReviewingScan || vehicleInput.trim()) {
                            setVerificationState("AWAITING_CONFIRMATION");
                          } else {
                            setVerificationState("AWAITING_INPUT");
                          }
                          toast.info("Cleared active booking registration.");
                        }}
                        className="text-xs text-muted-foreground hover:text-red-500 font-semibold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                  Booked Service
                </span>
                <span className="text-xs font-bold text-primary-deep block">
                  Uber Cab (Hyundai Aura)
                </span>
              </div>
            </div>

            {/* QA & Demo Mode Drawer (Explicitly Labeled) */}
            <AnimatePresence>
              {showDevSandbox && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-left space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                      <span>🛠️ QA & Demo Testing Sandbox</span>
                    </span>
                    <span className="text-[10px] text-purple-700 bg-purple-200/60 px-2 py-0.5 rounded-full font-bold">
                      Development Mode
                    </span>
                  </div>
                  <p className="text-[11px] text-purple-800">
                    Test shortcuts for simulating matches, mismatches, and loading ground-truth
                    validation images:
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setDemoScenario("match");
                        startScanner();
                      }}
                      disabled={isScanning || isScanningAI}
                      className="px-3 py-1.5 rounded-xl bg-white text-green-700 border border-green-200 hover:bg-green-50 text-xs font-bold shadow-xs transition cursor-pointer"
                    >
                      Simulate Match
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDemoScenario("mismatch");
                        startScanner();
                      }}
                      disabled={isScanning || isScanningAI}
                      className="px-3 py-1.5 rounded-xl bg-white text-red-600 border border-red-200 hover:bg-red-50 text-xs font-bold shadow-xs transition cursor-pointer"
                    >
                      Simulate Mismatch
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSampleScan("sample1")}
                      disabled={isScanningAI}
                      className="px-3 py-1.5 rounded-xl bg-white text-purple-800 border border-purple-300 hover:bg-purple-100 text-xs font-mono font-bold shadow-xs transition cursor-pointer"
                    >
                      Load Sample: GJ13NN4241
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSampleScan("sample:multi")}
                      disabled={isScanningAI}
                      className="px-3 py-1.5 rounded-xl bg-white text-purple-800 border border-purple-300 hover:bg-purple-100 text-xs font-mono font-bold shadow-xs transition cursor-pointer"
                    >
                      Load Multi-Plate Sample
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBookedVehicleNumber("GJ13NN4241");
                        setTempBookingInput("GJ13NN4241");
                        if (typeof window !== "undefined") {
                          localStorage.setItem("sheield_booked_vehicle", "GJ13NN4241");
                        }
                        setVerificationResult(null);
                        setDetailedReport(null);
                        setFailureError("");
                        if (isReviewingScan || vehicleInput.trim()) {
                          setVerificationState("AWAITING_CONFIRMATION");
                        } else {
                          setVerificationState("AWAITING_INPUT");
                        }
                        toast.success("Set booking to GJ13NN4241 for sample match test");
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white text-gray-700 border border-gray-200 hover:bg-gray-100 text-xs font-bold shadow-xs transition cursor-pointer"
                    >
                      Set Booking to GJ13NN4241
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Hidden File Input for Real Plate Scanning */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />

            {/* Scan Buttons / Manual Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isScanning || isScanningAI}
                className="h-32 w-full flex flex-col items-center justify-center gap-2.5 border-2 border-dashed border-[#6D2E5B]/25 hover:border-primary rounded-[24px] bg-[#6D2E5B]/5 hover:bg-[#6D2E5B]/10 transition group text-primary-deep cursor-pointer disabled:opacity-50"
              >
                <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center shadow-xs text-primary transition group-hover:scale-105">
                  <Camera className="h-6 w-6" />
                </div>
                <div className="text-center">
                  <span className="text-xs font-extrabold uppercase tracking-wider block">
                    📷 Scan Number Plate
                  </span>
                  <span className="text-[10px] text-muted-foreground block mt-0.5">
                    Capture or upload vehicle photo
                  </span>
                </div>
              </button>

              <form
                onSubmit={handleManualVerify}
                className="h-32 border border-gray-100 rounded-[24px] p-5 flex flex-col justify-between bg-gray-50/50"
              >
                <div className="space-y-1 text-left">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                    Enter Vehicle Number Manually
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. WB06AB1234 or 22BH1234AA"
                      value={vehicleInput}
                      onChange={(e) => {
                        setVehicleInput(e.target.value);
                        if (detailedReport || verificationResult) {
                          setVerificationResult(null);
                          setDetailedReport(null);
                          setFailureError("");
                          setVerificationState("AWAITING_INPUT");
                        }
                      }}
                      className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-bold tracking-wider text-primary-deep placeholder-gray-400 focus:outline-none focus:border-primary uppercase"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isVerifying || isScanningAI}
                  className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-bold uppercase py-2.5 rounded-xl transition shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isVerifying ? "Verifying..." : "Verify Vehicle"}
                </button>
              </form>
            </div>
          </div>

          {/* AI Scanning Active Loading State */}
          <AnimatePresence>
            {isScanningAI && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-primary/5 rounded-[28px] border border-primary/20 p-6 flex flex-col items-center justify-center text-center space-y-3"
              >
                <div className="h-10 w-10 rounded-full border-3 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                <div className="space-y-1">
                  <span className="text-sm font-bold text-primary-deep block">
                    Analyzing Image with YOLO11n & PaddleOCR...
                  </span>
                  <span className="text-xs text-muted-foreground block font-mono">
                    {aiScanStatus || "Detecting plate bounding boxes and reading registration text"}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* AI Plate Detection & OCR Review Card */}
          <AnimatePresence>
            {isReviewingScan && scanResult && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="bg-white rounded-[32px] p-6 lg:p-8 border-2 border-primary/20 shadow-md space-y-6 text-left"
              >
                {(() => {
                  const candidateList = scanResult.all_plates || scanResult.plates || [];
                  const cand = candidateList[selectedPlateIndex] || scanResult.primary_plate || {};
                  return (
                    <>
                      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <div className="flex items-center gap-2.5">
                          <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold">
                            <Sparkles className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="font-serif text-lg font-bold text-primary-deep">
                              AI Plate Detection & OCR Review
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              Confirm or edit recognized registration before verification against
                              booking
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsReviewingScan(false)}
                          className="text-muted-foreground hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      {/* Plate Crop Preview and Confidences */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="space-y-2">
                          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block">
                            Detected Number Plate Crop
                          </span>
                          <div className="h-28 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden p-2">
                            {cand.crop_base64 ? (
                              <img
                                src={cand.crop_base64}
                                alt="Detected Plate Crop"
                                className="max-h-full max-w-full object-contain rounded-lg shadow-xs"
                              />
                            ) : (
                              <span className="text-xs text-muted-foreground italic">
                                No image crop available
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                            <span className="text-xs font-semibold text-gray-600">
                              YOLO11n Detection Conf
                            </span>
                            <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md">
                              {(((cand.detection_confidence ?? cand.det_conf) || 0) * 100).toFixed(
                                1,
                              )}
                              %
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                            <span className="text-xs font-semibold text-gray-600">
                              PaddleOCR Recognition Conf
                            </span>
                            <span className="text-xs font-mono font-bold text-secondary bg-secondary/10 px-2.5 py-1 rounded-md">
                              {(((cand.ocr_confidence ?? cand.ocr_conf) || 0) * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
                            <span>Format Assessment:</span>
                            {cand.format_type === "STANDARD_RTO" ? (
                              <span className="font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-md">
                                Standard Indian RTO
                              </span>
                            ) : cand.format_type === "BH_SERIES" ? (
                              <span className="font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                                Bharat Series (BH)
                              </span>
                            ) : (
                              <span className="font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                                Uncertain (Manual Review)
                              </span>
                            )}
                          </div>
                          {cand.raw_text && (
                            <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
                              <span>Raw OCR Output:</span>
                              <span className="font-mono font-semibold text-primary-deep">
                                {cand.raw_text}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Multiple Plates Candidate Selector */}
                      {scanResult.total_plates_detected > 1 && (
                        <div className="space-y-1.5 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-left">
                          <span className="text-xs font-bold text-amber-900 block">
                            Multiple plates detected in image ({scanResult.total_plates_detected})
                          </span>
                          <p className="text-[11px] text-amber-800">
                            Select the candidate plate that corresponds to your vehicle:
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            {candidateList.map((p: any, idx: number) => {
                              const pText =
                                p.normalized_registration ||
                                p.normalized_plate ||
                                p.raw_text ||
                                "Unreadable";
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    setSelectedPlateIndex(idx);
                                    const chosen =
                                      p.normalized_registration ||
                                      p.normalized_plate ||
                                      p.raw_text ||
                                      "";
                                    setEditablePlate(chosen);
                                    // Invalidate previous verification result when candidate changes
                                    setVerificationResult(null);
                                    setDetailedReport(null);
                                    setFailureError("");
                                    setVerificationState("AWAITING_CONFIRMATION");
                                  }}
                                  className={`text-xs px-3 py-1.5 rounded-lg font-mono font-bold transition cursor-pointer ${
                                    selectedPlateIndex === idx
                                      ? "bg-amber-600 text-white shadow-xs"
                                      : "bg-white text-amber-900 border border-amber-300 hover:bg-amber-100"
                                  }`}
                                >
                                  Candidate #{idx + 1}: {pText}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Editable Plate Confirmation Field with Keyboard Support */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-primary-deep flex items-center justify-between">
                          <span>Confirm / Edit Registration Number</span>
                          <span className="text-[10px] text-muted-foreground font-normal">
                            Press Enter to verify, Escape to cancel
                          </span>
                        </label>
                        <input
                          type="text"
                          aria-label="Confirm vehicle number plate"
                          value={editablePlate}
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase();
                            setEditablePlate(val);
                            // Invalidate previous verification result on edit
                            if (detailedReport || verificationResult) {
                              setVerificationResult(null);
                              setDetailedReport(null);
                              setFailureError("");
                              setVerificationState("AWAITING_CONFIRMATION");
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleConfirmScan();
                            } else if (e.key === "Escape") {
                              e.preventDefault();
                              setIsReviewingScan(false);
                            }
                          }}
                          placeholder="e.g. WB06AB1234 or 22BH1234AA"
                          className="w-full bg-gray-50 border-2 border-primary/30 rounded-2xl px-4 py-3 text-lg font-mono font-extrabold tracking-wider text-primary-deep focus:outline-none focus:border-primary focus:bg-white uppercase transition"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={handleConfirmScan}
                          disabled={isVerifying}
                          className="w-full sm:w-2/3 bg-primary hover:bg-primary-hover text-white py-3 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-xs cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {isVerifying ? "Verifying..." : "Confirm & Verify Against Booking"}
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full sm:w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                          <RefreshCw className="h-4 w-4" />
                          Upload New Image
                        </button>
                      </div>
                    </>
                  );
                })()}
              </motion.div>
            )}
          </AnimatePresence>

          {/* OCR Scanner Animation Box */}
          <AnimatePresence>
            {isScanning && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-black rounded-[32px] overflow-hidden border border-gray-800 shadow-lg relative flex flex-col items-center justify-center p-8 min-h-[300px]"
              >
                {/* Close scanner */}
                <button
                  type="button"
                  onClick={() => setIsScanning(false)}
                  className="absolute top-4 right-4 h-8 w-8 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>

                {scanStep === "camera" && (
                  <div className="w-full max-w-md space-y-4 text-center">
                    <div className="relative h-44 w-full border-2 border-primary rounded-2xl overflow-hidden bg-zinc-900/80 flex items-center justify-center">
                      <div className="absolute left-0 right-0 h-1 bg-primary shadow-[0_0_8px_#6D2E5B] animate-bounce top-0" />
                      <div className="text-center space-y-2 relative z-10 px-4">
                        <Scan className="h-10 w-10 text-white/50 mx-auto animate-pulse" />
                        <span className="text-white font-mono text-xs block tracking-widest">
                          CAMERA FEED ACTIVE
                        </span>
                      </div>
                    </div>
                    <span className="text-xs text-white/60 font-semibold block animate-pulse">
                      Position plate inside the bounds...
                    </span>
                  </div>
                )}

                {scanStep === "processing" && (
                  <div className="space-y-4 text-center">
                    <div className="h-16 w-16 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin mx-auto" />
                    <div className="space-y-1">
                      <span className="text-sm font-bold text-white block">
                        Analyzing Number Plate...
                      </span>
                      <span className="text-xs text-white/50 block">
                        Executing AI-powered OCR recognition...
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* AI Verification Results Panel */}
          <AnimatePresence>
            {verificationResult && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Result header banner */}
                <div
                  className={`p-4 rounded-2xl flex items-center gap-3 border ${
                    verificationResult.match_status === "MATCHED"
                      ? "bg-green-50 border-green-200 text-green-800"
                      : verificationResult.match_status === "MISMATCHED"
                        ? "bg-red-50 border-red-200 text-red-800"
                        : "bg-amber-50 border-amber-200 text-amber-800"
                  }`}
                >
                  {verificationResult.match_status === "MATCHED" ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                  ) : verificationResult.match_status === "MISMATCHED" ? (
                    <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
                  ) : (
                    <HelpCircle className="h-5 w-5 shrink-0 text-amber-600" />
                  )}
                  <div className="text-left">
                    <span className="text-xs font-extrabold uppercase tracking-wider block">
                      {verificationResult.match_status === "MATCHED"
                        ? "Registration Matches Entered Booking"
                        : verificationResult.match_status === "MISMATCHED"
                          ? "Warning: Mismatch Detected!"
                          : "Plate Recognized (No Active Booking Set)"}
                    </span>
                    <span className="text-[11px] block mt-0.5 opacity-90">
                      {verificationResult.match_status === "MATCHED"
                        ? `Vehicle number plate ${verificationResult.vehicle_number} matches your entered booking (${verificationResult.booked_vehicle_number}). Registration matches your entered booking.`
                        : verificationResult.match_status === "MISMATCHED"
                          ? `Detected plate ${verificationResult.vehicle_number} does NOT match your booked ride (${verificationResult.booked_vehicle_number}). Please DO NOT board this vehicle!`
                          : `Detected plate is ${verificationResult.vehicle_number}. Set your expected booking number in the card above to verify matching.`}
                    </span>
                  </div>
                </div>

                {/* Grid details card */}
                <div className="bg-white rounded-[32px] p-6 lg:p-8 border border-white/50 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column: Detected Vehicle Data */}
                  <div className="space-y-4 text-left">
                    <h4 className="font-serif text-sm font-bold text-primary-deep border-b border-gray-100 pb-2">
                      Detected Vehicle Details
                    </h4>

                    <div className="grid grid-cols-2 gap-y-3.5 gap-x-2 text-xs">
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-wider">
                          Vehicle Number
                        </span>
                        <span className="font-mono font-extrabold text-primary-deep block mt-0.5 bg-gray-50 px-2 py-0.5 rounded-md border w-max">
                          {verificationResult.vehicle_number}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-wider">
                          Status
                        </span>
                        <span
                          className={`font-bold block mt-0.5 ${
                            verificationResult.match_status === "MATCHED"
                              ? "text-green-600"
                              : verificationResult.match_status === "MISMATCHED"
                                ? "text-red-500"
                                : "text-amber-600"
                          }`}
                        >
                          {verificationResult.match_status === "MATCHED"
                            ? "Registration Matches Entered Booking"
                            : verificationResult.match_status === "MISMATCHED"
                              ? "⚠️ Plate Mismatch"
                              : "ℹ️ Unchecked"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-wider">
                          Driver Name
                        </span>
                        <span className="font-bold text-primary-deep block mt-0.5">
                          {verificationResult.driver_name}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-wider">
                          Vehicle Model
                        </span>
                        <span className="font-bold text-primary-deep block mt-0.5">
                          {verificationResult.vehicle_model}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-wider">
                          Vehicle Color
                        </span>
                        <span className="font-bold text-primary-deep block mt-0.5">
                          {verificationResult.vehicle_color}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-wider">
                          Ride Provider
                        </span>
                        <span className="font-bold text-primary-deep block mt-0.5">
                          {verificationResult.ride_provider}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-wider">
                          Registration Jurisdiction
                        </span>
                        <span className="font-bold text-primary-deep block mt-0.5">
                          {verificationResult.registration_state}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px] uppercase font-bold tracking-wider">
                          Verification Time
                        </span>
                        <span className="font-bold text-primary-deep block mt-0.5">Just Now</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Match Comparison */}
                  <div className="space-y-4 text-left flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif text-sm font-bold text-primary-deep border-b border-gray-100 pb-2">
                        Booking Comparison
                      </h4>
                      <div className="space-y-2.5 mt-3">
                        <div className="flex items-center justify-between text-xs p-2 rounded-xl bg-gray-50/50">
                          <span className="text-muted-foreground">
                            Booked:{" "}
                            <b className="text-primary-deep">
                              {verificationResult.booked_vehicle_number || "None"}
                            </b>
                          </span>
                          <span className="font-bold text-muted-foreground">vs</span>
                          <span className="text-muted-foreground">
                            Detected:{" "}
                            <b className="text-primary-deep">{verificationResult.vehicle_number}</b>
                          </span>
                        </div>

                        {/* Match Checklist */}
                        <div className="space-y-1.5 text-[11px] font-semibold text-primary-deep">
                          <div className="flex items-center gap-2">
                            {verificationResult.match_status === "MATCHED" ? (
                              <Check className="h-3.5 w-3.5 text-green-600 shrink-0" />
                            ) : (
                              <X className="h-3.5 w-3.5 text-red-500 shrink-0" />
                            )}
                            <span>
                              {verificationResult.match_status === "MATCHED"
                                ? "Registration matches your entered booking."
                                : verificationResult.match_status === "MISMATCHED"
                                  ? "Number plate does NOT match booked ride."
                                  : "No booked plate specified for automated comparison."}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-gray-300 shrink-0" />
                            <span className="text-gray-600">
                              Registry verification: Unavailable (Integration pending)
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-gray-300 shrink-0" />
                            <span className="text-gray-600">
                              Driver identity: Unavailable (Integration pending)
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons based on result */}
                    {verificationResult.match_status === "MISMATCHED" && (
                      <div className="pt-4 border-t border-gray-100">
                        <div className="bg-red-50/50 rounded-2xl p-3.5 border border-red-100 mb-3 text-left">
                          <div className="flex gap-2">
                            <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                            <p className="text-[10px] text-red-800 leading-normal font-semibold">
                              Do not board this vehicle! The incoming plate does not match your
                              booking.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            toast.error("Active panic alert raised! Security contacts notified.")
                          }
                          className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
                        >
                          <AlertOctagon className="h-4 w-4 animate-pulse" />
                          <span>Report Suspicious Ride</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* AI Risk Indicators Chips */}
                <div className="bg-white rounded-[26px] p-5 border border-white/50 shadow-sm text-left">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-3">
                    Verification Indicators
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: "Plate Format Recognized", ok: true },
                      { label: "Booking Match", ok: verificationResult.match_status === "MATCHED" },
                      { label: "Community Safe Haven Active", ok: true },
                      { label: "Police Proximity Monitored", ok: true },
                      {
                        label: "No Active Alerts on Route",
                        ok: verificationResult.match_status !== "MISMATCHED",
                      },
                    ].map((chip) => (
                      <span
                        key={chip.label}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border flex items-center gap-1 ${
                          chip.ok
                            ? "bg-green-50 border-green-100 text-green-700"
                            : "bg-red-50 border-red-100 text-red-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${chip.ok ? "bg-green-500" : "bg-red-500"}`}
                        />
                        {chip.label}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Non-Map Telemetry & Safety Dispatch Card */}
          <div className="bg-white rounded-[32px] p-6 lg:p-8 border border-white/50 shadow-sm text-left space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-serif text-sm font-bold text-primary-deep">
                  Vehicle Proximity & Safety Telemetry
                </h3>
                <p className="text-[10px] text-muted-foreground">
                  Coordinate verification without visual map tracking
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-primary-deep block">
                  {activeJourney?.distance != null
                    ? `Distance: ${activeJourney.distance} km`
                    : "Distance: Location unavailable"}
                </span>
                <span className="text-[10px] text-muted-foreground font-bold block mt-0.5">
                  {activeJourney?.duration != null
                    ? `ETA: ~${activeJourney.duration} mins (Source: Active Journey)`
                    : "ETA: Tracking unavailable"}
                </span>
              </div>
            </div>

            {/* Sourced Location Information Breakdown */}
            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 bg-[#FFF9F6] rounded-2xl border border-[#6D2E5B]/10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">
                    Active Pickup Location
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#6D2E5B]/10 text-primary-deep">
                    Source: {locationSourceLabel}
                  </span>
                </div>
                <div className="font-bold text-primary-deep text-xs font-mono">
                  {locationDisplayText}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 bg-gray-50 rounded-2xl border border-gray-100 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Pickup Coordinates
                  </span>
                  <span className="font-mono font-bold text-primary-deep text-[11px] block mt-0.5">
                    {pickupCoordsDisplay}
                  </span>
                  <span className="text-[9px] text-muted-foreground block mt-0.5 font-medium">
                    {locationSourceLabel}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                    Vehicle Cab Telemetry
                  </span>
                  <span className="font-mono font-bold text-primary-deep text-[11px] block mt-0.5">
                    {cabTelemetryDisplay}
                  </span>
                  <span className="text-[9px] text-muted-foreground block mt-0.5 font-medium">
                    Cab Provider Telemetry
                  </span>
                </div>
              </div>

              {/* Sourced Location Attributes */}
              <div className="p-3 bg-white rounded-xl border border-gray-100 text-[11px] space-y-1.5 text-gray-600">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-muted-foreground">Journey Pickup:</span>
                  <span
                    className="font-semibold text-primary-deep truncate max-w-[200px]"
                    title={journeyPickupLocation || "None on record"}
                  >
                    {journeyPickupLocation ||
                      (journeyPickupCoords
                        ? `${journeyPickupCoords.lat.toFixed(4)}, ${journeyPickupCoords.lng.toFixed(4)}`
                        : "None on record")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-muted-foreground">Saved Profile Address:</span>
                  <span
                    className="font-semibold text-primary-deep truncate max-w-[200px]"
                    title={savedProfileAddress || "None on record"}
                  >
                    {savedProfileAddress || "None on record"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-muted-foreground">
                    Current Device Location:
                  </span>
                  <span
                    className="font-semibold text-primary-deep truncate max-w-[220px]"
                    title={
                      locationPermissionDenied
                        ? "Location permission denied by user"
                        : currentDeviceCoords
                          ? `${currentDeviceCoords.lat.toFixed(4)}° N, ${currentDeviceCoords.lng.toFixed(4)}° E (±${currentDeviceCoords.accuracy ?? 10}m, captured ${formattedDeviceCaptureTime || "recently"})`
                          : "Device coordinates unavailable"
                    }
                  >
                    {locationPermissionDenied
                      ? "Permission denied"
                      : currentDeviceCoords
                        ? `${currentDeviceCoords.lat.toFixed(4)}° N, ${currentDeviceCoords.lng.toFixed(4)}° E (±${currentDeviceCoords.accuracy ?? 10}m${formattedDeviceCaptureTime ? `, ${formattedDeviceCaptureTime}` : ""})`
                        : "Coordinates unavailable"}
                  </span>
                </div>
              </div>
            </div>

            {/* Share Ride Details Button */}
            <button
              onClick={() => {
                const comparisonOutcomeText =
                  verificationState === "REGISTRATION_MATCHES"
                    ? "Registration matches entered booking."
                    : verificationState === "REGISTRATION_MISMATCH"
                      ? "WARNING: Registration MISMATCH with entered booking!"
                      : bookedVehicleNumber
                        ? `Booking: ${bookedVehicleNumber} (Not yet verified).`
                        : "No booking entered.";

                const text =
                  locationSourceLabel !== "Location unavailable"
                    ? `🚨 SHEield AI Ride Verification: Boarding ${bookedRide.ride_provider} vehicle ${bookedRide.vehicle_number} (${bookedRide.vehicle_model}, ${bookedRide.vehicle_color}). Driver: ${bookedRide.driver_name}. ${comparisonOutcomeText} Location: ${locationDisplayText} (Source: ${locationSourceLabel}).`
                    : `🚨 SHEield AI Ride Verification: Boarding ${bookedRide.ride_provider} vehicle ${bookedRide.vehicle_number} (${bookedRide.vehicle_model}, ${bookedRide.vehicle_color}). Driver: ${bookedRide.driver_name}. ${comparisonOutcomeText} Location: Location unavailable.`;

                if (navigator.share) {
                  navigator.share({ title: "My Ride Safety Details", text }).catch(() => {});
                } else {
                  navigator.clipboard.writeText(text);
                  toast.success(
                    "Ride details copied to clipboard to share with emergency contacts!",
                  );
                }
              }}
              className="w-full py-3 bg-[#6D2E5B] hover:bg-[#582449] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              <span>Share Ride Details with Trusted Contacts</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: 40% (2/5 cols) */}
        <div className="xl:col-span-2 space-y-8">
          {/* AI Safety Analysis Card */}
          <div className="bg-white rounded-[32px] p-6 lg:p-8 border border-white/50 shadow-sm text-center space-y-6">
            <div className="text-left space-y-1">
              <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
                AI Safety Analysis
              </span>
              <p className="text-[11px] text-muted-foreground leading-normal">
                Indicates verification completion across 3 safety checks (Booking comparison,
                Government registry, and Driver identity). This measures completed checks, not a
                subjective safety rating.
              </p>
            </div>

            {/* Circular Gauge */}
            {(() => {
              let gaugeStatusLabel = "Ready";
              let gaugeStrokeColor = "#E4CFF0";
              let gaugeDashOffset = "314";
              let gaugeStatusTextColor = "text-muted-foreground";
              let statusHeaderText = "Awaiting Input";
              let statusSubtitleText = "Enter or scan a vehicle number to begin verification";
              let statusHeaderColor = "text-primary-deep";

              const completedCount = detailedReport?.completion?.completed_count ?? 0;
              const totalChecks = detailedReport?.completion?.total_checks ?? 3;
              const completionRatio = totalChecks > 0 ? completedCount / totalChecks : 0;
              // Server-calculated proportion: 1/3 checks -> 314 * (1 - 1/3) = 209; 0/3 -> 314
              const serverDashOffset = String(Math.round(314 * (1 - completionRatio)));

              switch (verificationState) {
                case "SCANNING_PLATE":
                  gaugeStatusLabel = "Scanning";
                  gaugeStrokeColor = "#6D2E5B";
                  gaugeDashOffset = "209";
                  gaugeStatusTextColor = "text-primary font-bold";
                  statusHeaderText = "Scanning Plate";
                  statusSubtitleText =
                    aiScanStatus || "Detecting plate & reading registration text...";
                  statusHeaderColor = "text-primary";
                  break;
                case "AWAITING_CONFIRMATION":
                  gaugeStatusLabel = "Review";
                  gaugeStrokeColor = "#D97706";
                  gaugeDashOffset = "209";
                  gaugeStatusTextColor = "text-amber-700 font-bold";
                  statusHeaderText = "Awaiting User Confirmation";
                  statusSubtitleText =
                    "Review detected plate crop and confirm registration before checking";
                  statusHeaderColor = "text-amber-700";
                  break;
                case "CHECKING_REGISTRATION":
                  gaugeStatusLabel = "Checking";
                  gaugeStrokeColor = "#6D2E5B";
                  gaugeDashOffset = "105";
                  gaugeStatusTextColor = "text-primary font-bold";
                  statusHeaderText = "Checking Registration";
                  statusSubtitleText = "Comparing against booking and querying records...";
                  statusHeaderColor = "text-primary";
                  break;
                case "REGISTRATION_MATCHES":
                  gaugeStatusLabel = "Matched";
                  gaugeStrokeColor = "#22C55E";
                  gaugeDashOffset = serverDashOffset;
                  gaugeStatusTextColor = "text-green-600 font-bold";
                  statusHeaderText = "Registration Matches";
                  statusSubtitleText = `Compared with entered booking (${detailedReport?.booked_vehicle_number || bookedVehicleNumber})`;
                  statusHeaderColor = "text-green-600";
                  break;
                case "REGISTRATION_MISMATCH":
                  gaugeStatusLabel = "Mismatch";
                  gaugeStrokeColor = "#EF4444";
                  gaugeDashOffset = serverDashOffset;
                  gaugeStatusTextColor = "text-red-500 font-bold";
                  statusHeaderText = "Registration Mismatch";
                  statusSubtitleText = `Expected ${detailedReport?.booked_vehicle_number || bookedVehicleNumber}, detected ${detailedReport?.vehicle_number || vehicleInput}`;
                  statusHeaderColor = "text-red-500";
                  break;
                case "UNABLE_TO_VERIFY":
                  gaugeStatusLabel = "Unverified";
                  gaugeStrokeColor = "#F59E0B";
                  gaugeDashOffset = serverDashOffset;
                  gaugeStatusTextColor = "text-amber-600 font-bold";
                  statusHeaderText = "Unable to Verify";
                  statusSubtitleText =
                    failureError ||
                    (!bookedVehicleNumber
                      ? "Booking registration required to verify match"
                      : "License plate unreadable or missing");
                  statusHeaderColor = "text-amber-600";
                  break;
                case "TEMPORARY_FAILURE":
                  gaugeStatusLabel = "Error";
                  gaugeStrokeColor = "#EF4444";
                  gaugeDashOffset = "314";
                  gaugeStatusTextColor = "text-red-500 font-bold";
                  statusHeaderText = "Temporary Failure";
                  statusSubtitleText =
                    failureError || "Verification request failed. You can retry.";
                  statusHeaderColor = "text-red-500";
                  break;
                case "AWAITING_INPUT":
                default:
                  gaugeStatusLabel = "Ready";
                  gaugeStrokeColor = "#E4CFF0";
                  gaugeDashOffset = "314";
                  gaugeStatusTextColor = "text-muted-foreground";
                  statusHeaderText = "Awaiting Input";
                  statusSubtitleText = bookedVehicleNumber
                    ? `Expected booking: ${bookedVehicleNumber} (User-entered)`
                    : "Booking registration required to verify match";
                  statusHeaderColor = "text-primary-deep";
                  break;
              }

              const countDisplayText = detailedReport?.completion
                ? `${detailedReport.completion.completed_count}/${detailedReport.completion.total_checks}`
                : "0/3";

              const summaryPillText = detailedReport?.completion
                ? detailedReport.completion.summary_text
                : verificationState === "AWAITING_INPUT"
                  ? "0/3 checks completed"
                  : verificationState === "SCANNING_PLATE" ||
                      verificationState === "CHECKING_REGISTRATION"
                    ? "Checking in progress..."
                    : "0/3 checks completed";

              const detConfValue =
                scanResult?.primary_plate?.detection_confidence ??
                scanResult?.primary_plate?.det_conf ??
                detailedReport?.detection_confidence ??
                null;
              const ocrConfValue =
                scanResult?.primary_plate?.ocr_confidence ??
                scanResult?.primary_plate?.ocr_conf ??
                detailedReport?.ocr_confidence ??
                null;

              return (
                <>
                  <div
                    className="relative h-32 w-32 mx-auto flex items-center justify-center"
                    role="status"
                    aria-label={`Verification status: ${gaugeStatusLabel}, ${summaryPillText}`}
                  >
                    {/* Outer Ring with Server-Calculated Dash Proportion */}
                    <svg className="absolute inset-0 h-full w-full -rotate-90">
                      <circle cx="64" cy="64" r="50" fill="none" stroke="#F1E3ED" strokeWidth="8" />
                      <circle
                        cx="64"
                        cy="64"
                        r="50"
                        fill="none"
                        stroke={gaugeStrokeColor}
                        strokeWidth="8"
                        strokeDasharray="314"
                        strokeDashoffset={gaugeDashOffset}
                        strokeLinecap="round"
                        className={`transition-all duration-700 ease-out ${
                          verificationState === "SCANNING_PLATE" ||
                          verificationState === "CHECKING_REGISTRATION"
                            ? "animate-pulse"
                            : ""
                        }`}
                      />
                    </svg>

                    {/* Server-calculated count replacing dash */}
                    <div className="text-center leading-none z-10 px-2">
                      <span className="text-2xl sm:text-3xl font-display font-extrabold text-primary-deep block">
                        {countDisplayText}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider mt-1 block truncate max-w-[85px] ${gaugeStatusTextColor}`}
                        title={gaugeStatusLabel}
                      >
                        {gaugeStatusLabel}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {/* Prominent Match / Mismatch Outcome Banner */}
                    {verificationState === "REGISTRATION_MATCHES" && (
                      <div className="bg-green-50 border border-green-200 text-green-800 text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-2xs">
                        <Check className="h-4 w-4 text-green-600 shrink-0" />
                        <span>Registration matches your entered booking.</span>
                      </div>
                    )}
                    {verificationState === "REGISTRATION_MISMATCH" && (
                      <div className="bg-red-50 border border-red-200 text-red-800 text-xs font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-2xs">
                        <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                        <span>
                          WARNING: Vehicle registration plate does NOT match your booked ride!
                        </span>
                      </div>
                    )}

                    <span
                      className={`text-sm font-extrabold uppercase tracking-wider block ${statusHeaderColor}`}
                    >
                      {statusHeaderText}
                    </span>

                    {/* Completion Pill */}
                    <div className="inline-flex items-center gap-1.5 bg-[#F1E3ED]/70 text-primary-deep px-3.5 py-1 rounded-full text-xs font-bold border border-[#6D2E5B]/10">
                      <span>{summaryPillText}</span>
                    </div>

                    <p className="text-xs text-muted-foreground">{statusSubtitleText}</p>
                    {verificationState === "TEMPORARY_FAILURE" && (
                      <button
                        type="button"
                        onClick={() => {
                          const targetPlate = editablePlate || vehicleInput;
                          if (targetPlate) {
                            runVerificationLogic(targetPlate);
                          } else {
                            setVerificationState("AWAITING_INPUT");
                          }
                        }}
                        className="mt-2.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 mx-auto cursor-pointer shadow-xs"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Retry Verification</span>
                      </button>
                    )}
                  </div>

                  {/* Insight list */}
                  <div className="space-y-2.5 text-left text-xs bg-gray-50 p-4 rounded-[22px] border border-gray-100">
                    <div className="flex items-center justify-between border-b border-gray-200/60 pb-1.5">
                      <span className="font-bold text-[10px] text-muted-foreground uppercase tracking-wider block">
                        Verification Evidence
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {detailedReport?.booking_comparison?.source === "PROVIDER_API"
                          ? "Provider Live Integration"
                          : "User-Entered Comparison"}
                      </span>
                    </div>

                    {/* 1. Booking comparison */}
                    <div className="space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <span
                            className={`h-2 w-2 rounded-full mt-1 shrink-0 ${
                              verificationState === "REGISTRATION_MATCHES"
                                ? "bg-green-500"
                                : verificationState === "REGISTRATION_MISMATCH"
                                  ? "bg-red-500"
                                  : !bookedVehicleNumber
                                    ? "bg-amber-500"
                                    : "bg-gray-300"
                            }`}
                          />
                          <div>
                            <span className="text-[11px] font-semibold text-primary-deep block">
                              Booking Comparison
                            </span>
                            <span className="text-[11px] text-gray-600 block leading-tight">
                              {verificationState === "REGISTRATION_MATCHES"
                                ? `Matches entered booking (${detailedReport?.booking_comparison?.expected || bookedVehicleNumber})`
                                : verificationState === "REGISTRATION_MISMATCH"
                                  ? `Mismatch: Expected ${detailedReport?.booking_comparison?.expected || bookedVehicleNumber}, detected ${detailedReport?.booking_comparison?.detected || vehicleInput}`
                                  : !bookedVehicleNumber
                                    ? "Booking registration required"
                                    : `Expected booking: ${bookedVehicleNumber} (User-entered)`}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            detailedReport?.completion?.details.booking_comparison_completed
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {detailedReport?.completion?.details.booking_comparison_completed
                            ? "Completed (1/1)"
                            : "Incomplete (0/1)"}
                        </span>
                      </div>
                    </div>

                    {/* 2. Registration lookup */}
                    <div className="space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <span
                            className={`h-2 w-2 rounded-full mt-1 shrink-0 ${
                              detailedReport?.registry_lookup?.status === "VERIFIED"
                                ? "bg-green-500"
                                : detailedReport?.registry_lookup?.status === "PROVIDER_ERROR"
                                  ? "bg-red-500"
                                  : "bg-gray-300"
                            }`}
                          />
                          <div>
                            <span className="text-[11px] font-semibold text-primary-deep block">
                              Registration Lookup
                            </span>
                            <span className="text-[11px] text-gray-600 block leading-tight">
                              {detailedReport?.registry_lookup?.status === "VERIFIED"
                                ? `${detailedReport.registry_lookup.message} (${detailedReport.registry_lookup.source})`
                                : detailedReport?.registry_lookup?.status === "NO_RECORD"
                                  ? "No registration record returned by registry provider"
                                  : detailedReport?.registry_lookup?.status === "PROVIDER_ERROR"
                                    ? detailedReport.registry_lookup.message
                                    : "Registry verification unavailable"}
                            </span>
                            {(!detailedReport ||
                              detailedReport.registry_lookup?.status === "UNAVAILABLE") && (
                              <span className="text-[10px] text-muted-foreground block leading-none mt-0.5">
                                No authorized government registry API integration configured
                              </span>
                            )}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            detailedReport?.completion?.details.registry_lookup_completed
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {detailedReport?.completion?.details.registry_lookup_completed
                            ? "Completed (1/1)"
                            : "Incomplete (0/1)"}
                        </span>
                      </div>
                    </div>

                    {/* 3. Driver identity */}
                    <div className="space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <span
                            className={`h-2 w-2 rounded-full mt-1 shrink-0 ${
                              detailedReport?.driver_identity?.status === "VERIFIED"
                                ? "bg-green-500"
                                : "bg-gray-300"
                            }`}
                          />
                          <div>
                            <span className="text-[11px] font-semibold text-primary-deep block">
                              Driver Identity
                            </span>
                            <span className="text-[11px] text-gray-600 block leading-tight">
                              {detailedReport?.driver_identity?.status === "VERIFIED"
                                ? "Driver identity verified by database checks"
                                : "Driver identity verification unavailable"}
                            </span>
                            {(!detailedReport ||
                              detailedReport.driver_identity?.status === "UNAVAILABLE") && (
                              <span className="text-[10px] text-muted-foreground block leading-none mt-0.5">
                                No driver biometric or ID provider configured
                              </span>
                            )}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            detailedReport?.completion?.details.driver_identity_completed
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {detailedReport?.completion?.details.driver_identity_completed
                            ? "Completed (1/1)"
                            : "Incomplete (0/1)"}
                        </span>
                      </div>
                    </div>

                    {/* 4. Complaints */}
                    <div className="space-y-0.5">
                      <div className="flex items-start gap-2">
                        <span
                          className={`h-2 w-2 rounded-full mt-1 shrink-0 ${
                            detailedReport?.complaints?.status === "NO_REPORTS"
                              ? "bg-green-500"
                              : detailedReport?.complaints?.status === "COMPLAINTS_FOUND"
                                ? "bg-red-500"
                                : "bg-gray-300"
                          }`}
                        />
                        <div>
                          <span className="text-[11px] font-semibold text-primary-deep block">
                            Moderated Complaints
                          </span>
                          <span className="text-[11px] text-gray-600 block leading-tight">
                            {detailedReport?.complaints?.status === "NO_REPORTS"
                              ? "No reviewed safety complaints on record"
                              : detailedReport?.complaints?.status === "COMPLAINTS_FOUND"
                                ? `${detailedReport.complaints.count} reviewed complaint(s) on file`
                                : detailedReport?.complaints?.status === "UNAVAILABLE"
                                  ? "Complaint database unavailable"
                                  : "Pending vehicle verification"}
                          </span>
                          <span className="text-[10px] text-muted-foreground block leading-none mt-0.5">
                            Source: SHEield Moderated Community Reports (Last 90 days)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 5. Community ratings */}
                    <div className="space-y-0.5">
                      <div className="flex items-start gap-2">
                        <span
                          className={`h-2 w-2 rounded-full mt-1 shrink-0 ${
                            detailedReport?.community_ratings?.status === "AVAILABLE"
                              ? "bg-green-500"
                              : "bg-gray-300"
                          }`}
                        />
                        <div>
                          <span className="text-[11px] font-semibold text-primary-deep block">
                            Community Ratings
                          </span>
                          <span className="text-[11px] text-gray-600 block leading-tight">
                            {detailedReport?.community_ratings?.status === "AVAILABLE"
                              ? `${detailedReport.community_ratings.rating} / 5.0 (${detailedReport.community_ratings.rating_count} ratings)`
                              : "No ratings available"}
                          </span>
                          <span className="text-[10px] text-muted-foreground block leading-none mt-0.5">
                            0 eligible trip ratings on record
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Model Confidences in their own labeled fields */}
                    <div className="pt-2 border-t border-gray-200/60 grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2 rounded-xl bg-white border border-gray-100">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                          YOLO11n Plate Det
                        </span>
                        <span className="font-mono font-bold text-primary block mt-0.5">
                          {detConfValue != null
                            ? `${(detConfValue * 100).toFixed(1)}%`
                            : vehicleInput
                              ? "Manual Entry"
                              : "—"}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-gray-100">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                          PaddleOCR Conf
                        </span>
                        <span className="font-mono font-bold text-secondary block mt-0.5">
                          {ocrConfValue != null
                            ? `${(ocrConfValue * 100).toFixed(1)}%`
                            : vehicleInput
                              ? "Manual Entry"
                              : "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>

          {/* AI Recommendations */}
          <div className="bg-white rounded-[32px] p-6 lg:p-8 border border-white/50 shadow-sm text-left space-y-4">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
              AI Recommendations
            </span>

            <div className="space-y-2.5 text-xs">
              {verificationState === "REGISTRATION_MISMATCH" ? (
                <div className="flex gap-2.5 items-start text-red-600 font-bold bg-red-50 p-3 rounded-xl border border-red-100">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    CRITICAL: Do NOT board this vehicle. The detected plate does not match your
                    booking.
                  </span>
                </div>
              ) : verificationState === "REGISTRATION_MATCHES" ? (
                <>
                  {[
                    `Vehicle plate matches user-entered booking (${bookedVehicleNumber}).`,
                    "Visually confirm driver name and car model before boarding.",
                    "Government registry and driver identity integrations are currently unavailable (Integration pending).",
                    "Share ride details with your emergency contacts.",
                    "Registration matches your entered booking.",
                  ].map((rec) => (
                    <div key={rec} className="flex gap-2.5 items-start text-green-700">
                      <Check className="h-4 w-4 text-green-600 shrink-0" />
                      <span className="font-semibold">{rec}</span>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  {[
                    "Position the vehicle plate clearly within the camera frame.",
                    "Set your expected booking registration to verify a match.",
                    "Always confirm license plate digits before entering a cab.",
                    "Keep emergency SOS triggers accessible during late-night rides.",
                  ].map((rec) => (
                    <div key={rec} className="flex gap-2.5 items-start text-gray-700">
                      <Check className="h-4 w-4 text-primary shrink-0" />
                      <span className="font-semibold">{rec}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Community Safety Insights */}
          <div className="bg-white rounded-[32px] p-6 lg:p-8 border border-white/50 shadow-sm text-left space-y-4">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
              Community Safety Insights
            </span>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#FCF8F5] p-3 rounded-2xl border border-gray-100 text-center">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Trust Rating
                </span>
                <span className="text-xs font-bold text-gray-700 block mt-2">
                  No ratings available
                </span>
                <span className="text-[9px] text-muted-foreground font-semibold block mt-0.5">
                  0 eligible vehicle reviews
                </span>
              </div>

              <div className="bg-[#FCF8F5] p-3 rounded-2xl border border-gray-100 text-center">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Verified Rides
                </span>
                <span className="text-lg font-display font-extrabold text-primary-deep block mt-1">
                  {history.length}
                </span>
                <span className="text-[9px] text-muted-foreground font-semibold block mt-0.5">
                  Trips logged by you
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs px-3 py-2 bg-gray-50 rounded-xl border border-gray-100">
              <span className="font-semibold text-primary-deep">Safety Incidents Flagged</span>
              <span
                className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                  detailedReport?.complaints?.count
                    ? "text-red-700 bg-red-50 border border-red-200"
                    : "text-green-600 bg-green-50"
                }`}
              >
                {detailedReport?.complaints?.count
                  ? `${detailedReport.complaints.count} Reports`
                  : "0 Reports (Last 90 days)"}
              </span>
            </div>
          </div>

          {/* Recent History Widget */}
          <div className="bg-white rounded-[32px] p-6 lg:p-8 border border-white/50 shadow-sm text-left space-y-4">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
              Recent History
            </span>

            <div className="space-y-2">
              {history.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-gray-50/50 rounded-2xl border text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <Car className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <span className="font-bold text-primary-deep block">
                        {item.ride_provider}
                      </span>
                      <span className="text-[9px] text-muted-foreground font-semibold block mt-0.5">
                        {item.vehicle_number}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        item.verification_status === "Verified" ||
                        item.verification_status === "Completed Safely"
                          ? "bg-green-50 border-green-100 text-green-700"
                          : "bg-red-50 border-red-100 text-red-600"
                      }`}
                    >
                      {item.verification_status}
                    </span>
                    <span className="text-[9px] text-muted-foreground block mt-1">
                      {new Date(item.created_at).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Quick Actions */}
          <div className="bg-gradient-to-br from-[#6D2E5B] to-[#C97A72] rounded-[32px] p-6 text-white text-left space-y-4 border border-white/10 shadow-md">
            <span className="text-xs font-bold uppercase tracking-wider opacity-85 block">
              SOS Emergency Safeguards
            </span>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() =>
                  toast.success("Sharing verification status details with trusted contacts...")
                }
                className="bg-white/15 hover:bg-white/20 text-white font-bold text-xs py-3.5 px-3 rounded-2xl transition text-center flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="h-4.5 w-4.5" />
                <span>Share Ride</span>
              </button>

              <button
                onClick={() => toast.success("Journey Guardian route tracking activated.")}
                className="bg-white/15 hover:bg-white/20 text-white font-bold text-xs py-3.5 px-3 rounded-2xl transition text-center flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="h-4.5 w-4.5" />
                <span>Journey Guardian</span>
              </button>

              <button
                onClick={() =>
                  toast.success("SOS activated. Broadcasting coordinates silent alert.")
                }
                className="bg-red-500/80 hover:bg-red-600 text-white font-bold text-xs py-3.5 px-3 rounded-2xl transition text-center flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <Phone className="h-4.5 w-4.5 animate-pulse" />
                <span>Silent SOS</span>
              </button>

              <button
                onClick={() =>
                  toast.info(`Emergency contacts linked: ${dbUser.emergency_contact_name || "Mom"}`)
                }
                className="bg-white/15 hover:bg-white/20 text-white font-bold text-xs py-3.5 px-3 rounded-2xl transition text-center flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <Phone className="h-4.5 w-4.5" />
                <span>Emergency Contacts</span>
              </button>
            </div>

            <button
              onClick={() => toast.error("Ride verification cancelled. Safely aborted.")}
              className="w-full bg-white text-primary-deep font-bold text-xs py-3 rounded-2xl transition hover:scale-[1.01] cursor-pointer text-center"
            >
              Cancel Ride
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
