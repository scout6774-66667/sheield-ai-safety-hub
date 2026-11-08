import { createServerFn } from "@tanstack/react-start";
import { prisma } from "./db.ts";
import { getCurrentUser } from "./auth.server.ts";

export interface IncidentNlpResult {
  suggestedSeverity: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  suggestedCategory:
    "HARASSMENT" | "SUSPICIOUS_ACTIVITY" | "POOR_LIGHTING" | "UNSAFE_ROAD" | "OTHER";
  confidence: number;
  threatKeywordsDetected: string[];
  requiresEmergencyEscalation: boolean;
  summary: string;
}

const CRITICAL_KEYWORDS = [
  "knife",
  "gun",
  "weapon",
  "assault",
  "grabbed",
  "raped",
  "attacked",
  "hit",
  "blood",
  "kill",
  "strangled",
  "abducted",
];

const HIGH_KEYWORDS = [
  "stalked",
  "stalking",
  "followed",
  "chased",
  "cornered",
  "threatened",
  "groped",
  "molested",
  "forced",
  "surrounded",
];

const MODERATE_KEYWORDS = [
  "catcalled",
  "leering",
  "verbal",
  "harassed",
  "drunk",
  "suspicious",
  "staring",
  "loitering",
  "uncomfortable",
];

const INFRASTRUCTURE_KEYWORDS = [
  "dark",
  "lighting",
  "streetlight",
  "bulb",
  "isolated",
  "deserted",
  "pothole",
  "broken",
];

export function analyzeIncidentText(text: string): IncidentNlpResult {
  const normalized = text.toLowerCase();
  const detectedCritical = CRITICAL_KEYWORDS.filter((w) => normalized.includes(w));
  const detectedHigh = HIGH_KEYWORDS.filter((w) => normalized.includes(w));
  const detectedModerate = MODERATE_KEYWORDS.filter((w) => normalized.includes(w));
  const detectedInfra = INFRASTRUCTURE_KEYWORDS.filter((w) => normalized.includes(w));

  const allDetected = [...detectedCritical, ...detectedHigh, ...detectedModerate, ...detectedInfra];

  let suggestedSeverity: "LOW" | "MODERATE" | "HIGH" | "CRITICAL" = "LOW";
  let requiresEmergencyEscalation = false;
  let suggestedCategory:
    "HARASSMENT" | "SUSPICIOUS_ACTIVITY" | "POOR_LIGHTING" | "UNSAFE_ROAD" | "OTHER" = "OTHER";

  if (detectedCritical.length > 0) {
    suggestedSeverity = "CRITICAL";
    requiresEmergencyEscalation = true;
    suggestedCategory = "HARASSMENT";
  } else if (detectedHigh.length > 0) {
    suggestedSeverity = "HIGH";
    suggestedCategory = "HARASSMENT";
  } else if (detectedModerate.length > 0) {
    suggestedSeverity = "MODERATE";
    suggestedCategory = "HARASSMENT";
  } else if (detectedInfra.length > 0) {
    suggestedSeverity = "MODERATE";
    suggestedCategory = "POOR_LIGHTING";
  }

  const confidence = Math.min(0.95, 0.65 + allDetected.length * 0.08);

  const summary = `AI NLP evaluated severity as ${suggestedSeverity} based on ${allDetected.length} risk terms detected (${allDetected.slice(0, 3).join(", ") || "none"}).`;

  return {
    suggestedSeverity,
    suggestedCategory,
    confidence: Number(confidence.toFixed(2)),
    threatKeywordsDetected: allDetected,
    requiresEmergencyEscalation,
    summary,
  };
}

export async function executeSubmitIncidentReport(
  userId: string,
  input: {
    title: string;
    description: string;
    category?: string;
    severity?: string;
    locationName?: string;
    latitude?: number;
    longitude?: number;
    evidenceUrl?: string;
  },
) {
  const nlp = analyzeIncidentText(input.description + " " + input.title);

  const finalSeverity = (input.severity || nlp.suggestedSeverity) as any;
  const finalCategory = (input.category || nlp.suggestedCategory) as any;

  const report = await prisma.communityReport.create({
    data: {
      user_id: userId,
      title: input.title,
      description: input.description,
      category: finalCategory,
      severity: finalSeverity,
      location_name: input.locationName || "Kolkata, WB",
      latitude: input.latitude ?? 22.5726,
      longitude: input.longitude ?? 88.3639,
      evidence_url: input.evidenceUrl || null,
      status: "PENDING",
    },
  });

  return {
    report,
    nlpAnalysis: nlp,
  };
}

// TanStack Start Server Functions
export const analyzeIncident = createServerFn({ method: "POST" })
  .validator((d: { text: string }) => d)
  .handler(async ({ data }) => {
    return analyzeIncidentText(data.text);
  });

export const submitIncidentReport = createServerFn({ method: "POST" })
  .validator(
    (d: {
      title: string;
      description: string;
      category?: string;
      severity?: string;
      locationName?: string;
      latitude?: number;
      longitude?: number;
      evidenceUrl?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const auth = await getCurrentUser();
    if (!auth.user) throw new Error("Unauthorized");
    return executeSubmitIncidentReport(auth.user.id, data);
  });

export const getUserIncidentReports = createServerFn({ method: "GET" }).handler(async () => {
  const auth = await getCurrentUser();
  if (!auth.user) throw new Error("Unauthorized");
  try {
    const list = await prisma.communityReport.findMany({
      where: { user_id: auth.user.id },
      orderBy: { created_at: "desc" },
      include: {
        verifications: true,
        disputes: true,
      },
    });
    return list || [];
  } catch {
    return [];
  }
});
