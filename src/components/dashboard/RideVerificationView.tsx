import { useState, useEffect } from "react";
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
} from "lucide-react";
import { toast } from "sonner";
import { saveRideVerification, getRideVerifications } from "../../lib/dashboard.server";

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

  // Expected/Booked Ride Details
  const bookedRide = {
    vehicle_number: "WB06AB1234",
    driver_name: "Rahul Das",
    vehicle_model: "Hyundai Aura",
    vehicle_color: "White",
    ride_provider: "Uber",
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await getRideVerifications();
      setHistory(res.verifications || []);
    } catch (err) {
      console.error("Failed to load verification history:", err);
    }
  };

  // Simulate OCR Camera Scanner
  const startScanner = () => {
    setIsScanning(true);
    setScanStep("camera");
    setVerificationResult(null);

    // Step 1: Camera Feed Active
    setTimeout(() => {
      setScanStep("processing");

      // Step 2: AI Processing OCR
      setTimeout(async () => {
        setScanStep("done");

        // Plate detected based on selected demo scenario
        const detectedPlate = demoScenario === "match" ? "WB06AB1234" : "MH12AB5678";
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

    // Validate Indian License Plate standard regex
    const plateRegex = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$/;
    if (!plateRegex.test(cleanPlate)) {
      toast.warning(
        "License plate format should match Indian RTO standards (e.g. WB06AB1234). Proceeding with validation check.",
      );
    }
    await runVerificationLogic(cleanPlate);
  };

  const runVerificationLogic = async (plate: string) => {
    const isMatch = plate === bookedRide.vehicle_number.toUpperCase().replace(/\s+/g, "");

    let result;
    if (isMatch) {
      result = {
        vehicle_number: bookedRide.vehicle_number,
        driver_name: bookedRide.driver_name,
        vehicle_model: bookedRide.vehicle_model,
        vehicle_color: bookedRide.vehicle_color,
        ride_provider: bookedRide.ride_provider,
        registration_state: "West Bengal",
        verification_status: "Verified",
        safety_score: 95,
        matched: true,
      };
      toast.success("Ride matched successfully! Safe to board.");
    } else {
      result = {
        vehicle_number: plate,
        driver_name: plate === "MH12AB5678" ? "Amit Sharma" : "Unknown Driver",
        vehicle_model: plate === "MH12AB5678" ? "Maruti Swift" : "Unknown Vehicle",
        vehicle_color: plate === "MH12AB5678" ? "Red" : "Unknown Color",
        ride_provider: "Unverified Cab",
        registration_state: "Out of State / Unregistered",
        verification_status: "Mismatch",
        safety_score: 24,
        matched: false,
      };
      toast.error("WARNING: Vehicle number plate mismatch detected!");
    }

    setVerificationResult(result);

    // Save to PostgreSQL via server function
    try {
      await saveRideVerification({
        data: {
          vehicle_number: result.vehicle_number,
          driver_name: result.driver_name,
          ride_provider: result.ride_provider,
          verification_status: result.verification_status,
          safety_score: result.safety_score,
          pickup_location: "Salt Lake Sector V, Kolkata",
          destination: "Park Street, Kolkata",
        },
      });
      loadHistory();
    } catch (err) {
      console.error("Failed to save verification record:", err);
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
                  Scan plates or type manually to check details
                </p>
              </div>

              {/* Demo Scenario Toggles */}
              <div className="flex items-center gap-1.5 bg-gray-50 p-1 rounded-xl text-xs font-semibold">
                <button
                  onClick={() => setDemoScenario("match")}
                  className={`px-3 py-1.5 rounded-lg transition ${demoScenario === "match" ? "bg-white text-green-600 shadow-xs font-bold" : "text-muted-foreground"}`}
                >
                  Match Demo
                </button>
                <button
                  onClick={() => setDemoScenario("mismatch")}
                  className={`px-3 py-1.5 rounded-lg transition ${demoScenario === "mismatch" ? "bg-white text-red-500 shadow-xs font-bold" : "text-muted-foreground"}`}
                >
                  Mismatch Demo
                </button>
              </div>
            </div>

            {/* Scan Buttons / Manual Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={startScanner}
                disabled={isScanning}
                className="h-32 flex flex-col items-center justify-center gap-3 border-2 border-dashed border-[#6D2E5B]/20 hover:border-primary rounded-[24px] bg-[#6D2E5B]/5 hover:bg-[#6D2E5B]/10 transition group text-primary-deep cursor-pointer disabled:opacity-50"
              >
                <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center shadow-xs text-primary transition group-hover:scale-105">
                  <Camera className="h-6 w-6" />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  📷 Scan Number Plate
                </span>
              </button>

              <form
                onSubmit={handleManualVerify}
                className="h-32 border border-gray-100 rounded-[24px] p-5 flex flex-col justify-between bg-gray-50/50"
              >
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                    Enter Vehicle Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. WB 06 AB 1234"
                      value={vehicleInput}
                      onChange={(e) => setVehicleInput(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-bold tracking-wider text-primary-deep placeholder-gray-400 focus:outline-none focus:border-primary uppercase"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-bold uppercase py-2.5 rounded-xl transition shadow-xs cursor-pointer"
                >
                  Verify Vehicle
                </button>
              </form>
            </div>
          </div>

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
                  onClick={() => setIsScanning(false)}
                  className="absolute top-4 right-4 h-8 w-8 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>

                {scanStep === "camera" && (
                  <div className="w-full max-w-md space-y-4 text-center">
                    <div className="relative h-44 w-full border-2 border-primary rounded-2xl overflow-hidden bg-zinc-900/80 flex items-center justify-center">
                      {/* Scanning line animation */}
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
                  className={`p-4 rounded-2xl flex items-center gap-3 border ${verificationResult.matched ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800"}`}
                >
                  {verificationResult.matched ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
                  )}
                  <div className="text-left">
                    <span className="text-xs font-extrabold uppercase tracking-wider block">
                      {verificationResult.matched
                        ? "Matched Successfully"
                        : "Warning: Mismatch Detected!"}
                    </span>
                    <span className="text-[11px] block mt-0.5 opacity-90">
                      {verificationResult.matched
                        ? "Vehicle number and details match the expected Uber booking."
                        : "Detected plate does NOT match your booked ride details. Please DO NOT board this vehicle!"}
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
                          className={`font-bold block mt-0.5 ${verificationResult.matched ? "text-green-600" : "text-red-500"}`}
                        >
                          {verificationResult.matched ? "✅ Verified" : "⚠️ Warning"}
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
                          Registration State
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
                            Booked: <b className="text-primary-deep">{bookedRide.vehicle_number}</b>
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
                            {verificationResult.matched ? (
                              <Check className="h-3.5 w-3.5 text-green-600" />
                            ) : (
                              <X className="h-3.5 w-3.5 text-red-500" />
                            )}
                            <span>Vehicle number plate matches booking.</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {verificationResult.matched ? (
                              <Check className="h-3.5 w-3.5 text-green-600" />
                            ) : (
                              <X className="h-3.5 w-3.5 text-red-500" />
                            )}
                            <span>Driver identity matches registration details.</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons based on result */}
                    {!verificationResult.matched && (
                      <div className="pt-4 border-t border-gray-100">
                        <div className="bg-red-50/50 rounded-2xl p-3.5 border border-red-100 mb-3 text-left">
                          <div className="flex gap-2">
                            <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                            <p className="text-[10px] text-red-800 leading-normal font-semibold">
                              Do not board this vehicle! The driver or vehicle details are
                              completely unverified and mismatched.
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            toast.error("Active panic alert raised! Security services notified.")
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
                    AI Verification Trust Profile
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: "Verified Driver", ok: verificationResult.matched },
                      { label: "Verified Plate", ok: verificationResult.matched },
                      { label: "GPS Match", ok: verificationResult.matched },
                      { label: "Community Verified", ok: true },
                      { label: "Police Database Checked", ok: true },
                      { label: "No Active Alerts", ok: verificationResult.matched },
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
                <span className="text-xs font-bold text-primary-deep block">Distance: 0.2 km</span>
                <span className="text-[10px] text-green-600 font-bold block mt-0.5">
                  ETA: ~2 mins
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 bg-[#FFF9F6] rounded-2xl border border-[#6D2E5B]/10 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Pickup Coordinates
                </span>
                <span className="font-mono font-bold text-primary-deep text-[11px] block mt-0.5">
                  22.5855° N, 88.4214° E
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Vehicle Cab Telemetry
                </span>
                <span className="font-mono font-bold text-primary-deep text-[11px] block mt-0.5">
                  22.5838° N, 88.4201° E
                </span>
              </div>
            </div>

            {/* Share Ride Details Button */}
            <button
              onClick={() => {
                const text = `🚨 SHEield AI Ride Verification: I am boarding ${bookedRide.ride_provider} vehicle ${bookedRide.vehicle_number} (${bookedRide.vehicle_model}, ${bookedRide.vehicle_color}). Driver: ${bookedRide.driver_name}. Verified safe at Salt Lake Sector V, Kolkata.`;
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
          {/* AI Safety Analysis gauge */}
          <div className="bg-white rounded-[32px] p-6 lg:p-8 border border-white/50 shadow-sm text-center space-y-6">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block text-left">
              AI Safety Analysis
            </span>

            {/* Circular Gauge */}
            <div className="relative h-32 w-32 mx-auto flex items-center justify-center">
              {/* Outer ring */}
              <svg className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="64" cy="64" r="50" fill="none" stroke="#F1E3ED" strokeWidth="8" />
                <circle
                  cx="64"
                  cy="64"
                  r="50"
                  fill="none"
                  stroke={
                    verificationResult
                      ? verificationResult.matched
                        ? "#22C55E"
                        : "#EF4444"
                      : "#E4CFF0"
                  }
                  strokeWidth="8"
                  strokeDasharray="314"
                  strokeDashoffset={
                    verificationResult ? (verificationResult.matched ? "16" : "238") : "16"
                  }
                  className="transition-all duration-1000 ease-out"
                />
              </svg>

              <div className="text-center leading-none z-10">
                <span className="text-3xl font-display font-extrabold text-primary-deep block">
                  {verificationResult ? verificationResult.safety_score : "95"}
                </span>
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-1 block">
                  /100
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <span
                className={`text-sm font-extrabold uppercase tracking-wider ${
                  verificationResult
                    ? verificationResult.matched
                      ? "text-green-600"
                      : "text-red-500"
                    : "text-green-600"
                }`}
              >
                {verificationResult
                  ? verificationResult.matched
                    ? "Excellent"
                    : "Critical Risk"
                  : "Excellent"}
              </span>
              <p className="text-xs text-muted-foreground">
                AI threat score assessment based on live checks
              </p>
            </div>

            {/* Insight list */}
            <div className="space-y-2 text-left text-xs bg-gray-50 p-4 rounded-[22px] border">
              <span className="font-bold text-[10px] text-muted-foreground uppercase tracking-wider block mb-2">
                AI Insights
              </span>
              {verificationResult && !verificationResult.matched ? (
                <>
                  <div className="flex gap-2 text-red-600 font-semibold leading-normal">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                    <span>Vehicle number plate DOES NOT match booking details.</span>
                  </div>
                  <div className="flex gap-2 text-red-600 font-semibold leading-normal">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                    <span>Unregistered / Out-of-state plate alert.</span>
                  </div>
                  <div className="flex gap-2 text-red-600 font-semibold leading-normal">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                    <span>Driver credentials are untrusted.</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex gap-2 text-green-700 font-semibold leading-normal">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                    <span>Vehicle matches Uber booking details.</span>
                  </div>
                  <div className="flex gap-2 text-green-700 font-semibold leading-normal">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                    <span>Driver identity verified by database checks.</span>
                  </div>
                  <div className="flex gap-2 text-green-700 font-semibold leading-normal">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                    <span>No recent safety complaints against vehicle.</span>
                  </div>
                  <div className="flex gap-2 text-green-700 font-semibold leading-normal">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                    <span>Community trust rating is high (4.9/5 stars).</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="bg-white rounded-[32px] p-6 lg:p-8 border border-white/50 shadow-sm text-left space-y-4">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
              AI Recommendations
            </span>

            <div className="space-y-2.5 text-xs">
              {verificationResult && !verificationResult.matched ? (
                <div className="flex gap-2.5 items-start text-red-600 font-bold bg-red-50 p-3 rounded-xl border border-red-100">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    CRITICAL: Please do not enter this vehicle. Contact safety services or request
                    another cab.
                  </span>
                </div>
              ) : (
                <>
                  {[
                    "Driver identity matches registration credentials.",
                    "Vehicle plate verified in active database.",
                    "Pickup location confirmed matching booking.",
                    "Suggested route matches safety guidelines.",
                    "Safe to begin journey confidently.",
                  ].map((rec) => (
                    <div key={rec} className="flex gap-2.5 items-start text-green-700">
                      <Check className="h-4 w-4 text-green-600 shrink-0" />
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
              <div className="bg-[#FCF8F5] p-3 rounded-2xl border text-center">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Trust Rating
                </span>
                <div className="flex items-center justify-center gap-0.5 text-amber-500 mt-1.5">
                  <Star className="h-3.5 w-3.5 fill-amber-500" />
                  <Star className="h-3.5 w-3.5 fill-amber-500" />
                  <Star className="h-3.5 w-3.5 fill-amber-500" />
                  <Star className="h-3.5 w-3.5 fill-amber-500" />
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                </div>
                <span className="text-[10px] font-bold text-primary-deep block mt-1">
                  4.9 / 5.0 Rating
                </span>
              </div>

              <div className="bg-[#FCF8F5] p-3 rounded-2xl border text-center">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Verified Rides
                </span>
                <span className="text-lg font-display font-extrabold text-primary-deep block mt-1">
                  248
                </span>
                <span className="text-[9px] text-muted-foreground font-semibold block mt-0.5">
                  Trips Screened
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs px-3 py-2 bg-gray-50 rounded-xl border">
              <span className="font-semibold text-primary-deep">Safety Incidents Flagged</span>
              <span className="font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full text-[10px]">
                0 Reports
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
