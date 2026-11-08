export type IncidentReviewStatus = "PENDING_REVIEW" | "APPROVED" | "REJECTED" | "INSUFFICIENT_INFO";

export type ExtractedIncidentCategory =
  | "SEXUAL_ASSAULT"
  | "HARASSMENT_STALKING"
  | "DOMESTIC_DOWRY"
  | "KIDNAPPING_TRAFFICKING"
  | "HOMICIDE_VIOLENCE"
  | "CYBER_HARASSMENT"
  | "OTHER";

export type LocationPrecision = "LOCALITY" | "CITY" | "DISTRICT" | "STATE" | "UNKNOWN";

export type IncidentGeocodingStatus =
  | "NOT_REQUESTED"
  | "PENDING"
  | "MATCHED_PENDING_REVIEW"
  | "CONFIRMED"
  | "AMBIGUOUS"
  | "NOT_FOUND"
  | "FAILED"
  | "STALE";

export interface GeocodedLocationCandidate {
  placeId: string;
  displayName: string;
  locality?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  country: string;
  lat: number;
  lng: number;
  bbox?: [number, number, number, number]; // [minLat, minLng, maxLat, maxLng]
  precision: LocationPrecision;
  confidenceScore?: number;
  source: string;
  rawType?: string;
  stateMatch?: boolean;
  cityMatch?: boolean;
}

export interface GeocodeIncidentInput {
  incidentId: string;
  forceRefresh?: boolean;
}

export interface ConfirmIncidentLocationInput {
  incidentId: string;
  candidatePlaceId?: string;
  customCoordinates?: {
    lat: number;
    lng: number;
    precision: LocationPrecision;
    reason: string;
    evidence: string;
  };
  notes?: string;
}

export interface RejectIncidentLocationInput {
  incidentId: string;
  reason: string;
  notes?: string;
}

export interface ReportedIncidentMapItem {
  id: string;
  category: ExtractedIncidentCategory;
  categoryLabel: string;
  summary: string;
  displayLocation: string;
  locality: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  precision: LocationPrecision;
  lat: number;
  lng: number;
  bbox?: [number, number, number, number];
  incidentDateStart: string | null;
  incidentDateEnd: string | null;
  incidentDateInferred: boolean;
  articlePublishedAt: string;
  primarySourceName: string;
  primarySourceUrl: string;
  reviewStatus: "APPROVED";
  geocodingStatus: "CONFIRMED";
  verificationNotice: string;
}

export type NonIncidentType =
  | "OPINION_EDITORIAL"
  | "GENERAL_ADVICE"
  | "STATISTICS_REPORT"
  | "POLICY_ANNOUNCEMENT"
  | "COURT_PROCEEDING_HISTORICAL"
  | "UNRELATED";

export interface ArticleInput {
  title: string;
  summary: string;
  content?: string | null;
  sourceName: string;
  sourceUrl: string;
  publishedAt: Date | string;
  category?: string;
  locationTag?: string;
}

export interface ExtractedIncidentCandidate {
  // Classification
  category: ExtractedIncidentCategory;
  categoryLabel: string;
  categoryExcerpt: string | null;

  // Non-incident detection
  isActualIncidentReport: boolean;
  nonIncidentReason: string | null;

  // Summary
  summary: string;

  // Location details
  locationWording: string | null;
  locality: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  locationPrecision: LocationPrecision;
  locationExcerpt: string | null;
  locationIsPoliceOrCourtOnly: boolean;

  // Temporal details
  incidentDateStart: Date | null;
  incidentDateEnd: Date | null;
  incidentDateInferred: boolean;
  dateWording: string | null;
  dateExcerpt: string | null;
  isHistoricalCase: boolean;
  articlePublishedAt: Date;

  // Provenance
  primarySourceName: string;
  primarySourceUrl: string;

  // Extraction metadata
  extractionMethod: string;
  confidenceScore: number;
  confidenceIsCalibrated: boolean;

  // Review flags
  reviewStatus: IncidentReviewStatus;
  reviewReasons: string[];
}

export interface ExtractionResult {
  success: boolean;
  candidate: ExtractedIncidentCandidate | null;
  insufficientInfoReason: string | null;
  rawTextAnalyzedLength: number;
}

export interface IncidentExtractorService {
  readonly version: string;
  readonly extractionMethod: string;
  extractIncident(article: ArticleInput): Promise<ExtractionResult>;
  extractBatch(articles: ArticleInput[]): Promise<ExtractionResult[]>;
}

export interface ReviewIncidentInput {
  incidentId: string;
  action: "APPROVE" | "REJECT" | "MARK_INSUFFICIENT";
  notes?: string;
  rejectionReason?: string;
}

export interface UpdateIncidentInput {
  incidentId: string;
  category?: ExtractedIncidentCategory;
  summary?: string;
  locality?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  locationPrecision?: LocationPrecision;
  locationWording?: string | null;
  incidentDateStart?: string | null;
  incidentDateEnd?: string | null;
  notes?: string;
}

export interface LinkArticleInput {
  targetIncidentId: string;
  sourceUrl: string;
  sourceName: string;
  title: string;
  publishedAt?: string;
  notes?: string;
}
