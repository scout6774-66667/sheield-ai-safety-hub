import { z } from "zod";

export interface RawNCRBRecord {
  state_ut: string;
  district_city: string;
  geographic_level: "METROPOLITAN" | "DISTRICT" | "STATE";
  year: number;
  violent_crime_count: number;
  crimes_against_women: number;
  kidnapping_abduction: number;
  population_benchmark: number;
  rate_per_lakh: number;
  safety_index_baseline: number;
  source_attribution: string;
}

export const rawNCRBMetropolitanBenchmark: RawNCRBRecord[] = [
  {
    state_ut: "West Bengal",
    district_city: "Kolkata",
    geographic_level: "METROPOLITAN",
    year: 2022,
    violent_crime_count: 2142,
    crimes_against_women: 1783,
    kidnapping_abduction: 612,
    population_benchmark: 44.97,
    rate_per_lakh: 86.5,
    safety_index_baseline: 78.4,
    source_attribution:
      "NCRB Crime in India (CII) 2022 Table 1.1 & Table 3A.1 - Ministry of Home Affairs",
  },
  {
    state_ut: "West Bengal",
    district_city: "North 24 Parganas",
    geographic_level: "DISTRICT",
    year: 2022,
    violent_crime_count: 4820,
    crimes_against_women: 3610,
    kidnapping_abduction: 1280,
    population_benchmark: 100.09,
    rate_per_lakh: 97.2,
    safety_index_baseline: 74.2,
    source_attribution:
      "NCRB Crime in India (CII) 2022 District Profiles - Ministry of Home Affairs",
  },
  {
    state_ut: "West Bengal",
    district_city: "West Bengal",
    geographic_level: "STATE",
    year: 2022,
    violent_crime_count: 34120,
    crimes_against_women: 34738,
    kidnapping_abduction: 7850,
    population_benchmark: 912.76,
    rate_per_lakh: 204.3,
    safety_index_baseline: 72.8,
    source_attribution:
      "NCRB Crime in India (CII) 2022 State Compendium - Ministry of Home Affairs",
  },
  {
    state_ut: "Delhi",
    district_city: "Delhi",
    geographic_level: "METROPOLITAN",
    year: 2022,
    violent_crime_count: 11016,
    crimes_against_women: 14247,
    kidnapping_abduction: 5585,
    population_benchmark: 163.15,
    rate_per_lakh: 1444.7,
    safety_index_baseline: 56.5,
    source_attribution:
      "NCRB Crime in India (CII) 2022 Metropolitan Chapters - Ministry of Home Affairs",
  },
  {
    state_ut: "Maharashtra",
    district_city: "Mumbai",
    geographic_level: "METROPOLITAN",
    year: 2022,
    violent_crime_count: 6825,
    crimes_against_women: 6176,
    kidnapping_abduction: 2740,
    population_benchmark: 183.94,
    rate_per_lakh: 376.3,
    safety_index_baseline: 72.1,
    source_attribution:
      "NCRB Crime in India (CII) 2022 Metropolitan Chapters - Ministry of Home Affairs",
  },
  {
    state_ut: "Karnataka",
    district_city: "Bengaluru",
    geographic_level: "METROPOLITAN",
    year: 2022,
    violent_crime_count: 4210,
    crimes_against_women: 3924,
    kidnapping_abduction: 1050,
    population_benchmark: 84.43,
    rate_per_lakh: 412.5,
    safety_index_baseline: 75.6,
    source_attribution:
      "NCRB Crime in India (CII) 2022 Metropolitan Chapters - Ministry of Home Affairs",
  },
  {
    state_ut: "Tamil Nadu",
    district_city: "Chennai",
    geographic_level: "METROPOLITAN",
    year: 2022,
    violent_crime_count: 2840,
    crimes_against_women: 782,
    kidnapping_abduction: 210,
    population_benchmark: 86.53,
    rate_per_lakh: 498.2,
    safety_index_baseline: 81.3,
    source_attribution:
      "NCRB Crime in India (CII) 2022 Metropolitan Chapters - Ministry of Home Affairs",
  },
  {
    state_ut: "Telangana",
    district_city: "Hyderabad",
    geographic_level: "METROPOLITAN",
    year: 2022,
    violent_crime_count: 2980,
    crimes_against_women: 2978,
    kidnapping_abduction: 820,
    population_benchmark: 68.09,
    rate_per_lakh: 420.1,
    safety_index_baseline: 76.9,
    source_attribution:
      "NCRB Crime in India (CII) 2022 Metropolitan Chapters - Ministry of Home Affairs",
  },
  {
    state_ut: "Maharashtra",
    district_city: "Pune",
    geographic_level: "METROPOLITAN",
    year: 2022,
    violent_crime_count: 2410,
    crimes_against_women: 1820,
    kidnapping_abduction: 640,
    population_benchmark: 50.49,
    rate_per_lakh: 345.8,
    safety_index_baseline: 77.2,
    source_attribution:
      "NCRB Crime in India (CII) 2022 Metropolitan Chapters - Ministry of Home Affairs",
  },
];

// Validation schema for raw historical crime data
const historicalRecordSchema = z.object({
  state_ut: z.string().min(1),
  district_city: z.string().min(1),
  geographic_level: z.enum(["METROPOLITAN", "DISTRICT", "STATE"]),
  year: z.number().int().min(2010).max(2030),
  violent_crime_count: z.number().int().nonnegative().default(0),
  crimes_against_women: z.number().int().nonnegative().default(0),
  kidnapping_abduction: z.number().int().nonnegative().default(0),
  population_benchmark: z.number().positive().nullable().optional(),
  rate_per_lakh: z.number().nonnegative().nullable().optional(),
  safety_index_baseline: z.number().min(0).max(100).default(75.0),
  source_attribution: z.string().min(5),
});

export type ValidatedHistoricalCrimeRecord = z.infer<typeof historicalRecordSchema>;

export interface HistoricalCrimeContextResult {
  availability: "available" | "unavailable";
  geographicLevel: "METROPOLITAN" | "DISTRICT" | "STATE" | null;
  matchedEntity: string | null;
  stateUt: string | null;
  reportingYear: number | null;
  baselineScore: number | null; // 0-100
  violentCrimeCount: number | null;
  crimesAgainstWomenCount: number | null;
  ratePerLakh: number | null;
  sourceAttribution: string | null;
  explanation: string;
  limitations: string[];
}

export interface IngestionStatistics {
  totalRawRecords: number;
  validRecords: number;
  invalidRecords: number;
  uniqueJurisdictions: number;
  yearRange: [number, number];
  ingestedTimestamp: string;
}

/**
 * Validates and normalizes raw historical crime source records.
 */
export function preprocessHistoricalCrimeData(rawRecords: unknown[]): {
  valid: ValidatedHistoricalCrimeRecord[];
  invalid: Array<{ index: number; error: string }>;
  stats: IngestionStatistics;
} {
  const valid: ValidatedHistoricalCrimeRecord[] = [];
  const invalid: Array<{ index: number; error: string }> = [];
  const jurisdictions = new Set<string>();
  let minYear = 9999;
  let maxYear = 0;

  for (let i = 0; i < rawRecords.length; i++) {
    const item = rawRecords[i];
    const parsed = historicalRecordSchema.safeParse(item);
    if (parsed.success) {
      const rec = parsed.data;
      valid.push(rec);
      jurisdictions.add(`${rec.district_city}::${rec.geographic_level}`);
      if (rec.year < minYear) minYear = rec.year;
      if (rec.year > maxYear) maxYear = rec.year;
    } else {
      invalid.push({ index: i, error: parsed.error.message });
    }
  }

  const stats: IngestionStatistics = {
    totalRawRecords: rawRecords.length,
    validRecords: valid.length,
    invalidRecords: invalid.length,
    uniqueJurisdictions: jurisdictions.size,
    yearRange: [minYear === 9999 ? 2022 : minYear, maxYear === 0 ? 2022 : maxYear],
    ingestedTimestamp: new Date().toISOString(),
  };

  return { valid, invalid, stats };
}

/**
 * Ensures historical records are ingested into PostgreSQL database.
 */
export async function seedHistoricalCrimeRecords(): Promise<IngestionStatistics> {
  const { db } = await import("./db.ts");
  const { valid, stats } = preprocessHistoricalCrimeData(rawNCRBMetropolitanBenchmark);

  for (const record of valid) {
    await db.historicalCrimeRecord.upsert({
      where: {
        district_city_year_geographic_level: {
          district_city: record.district_city,
          year: record.year,
          geographic_level: record.geographic_level,
        },
      },
      update: {
        state_ut: record.state_ut,
        violent_crime_count: record.violent_crime_count,
        crimes_against_women: record.crimes_against_women,
        kidnapping_abduction: record.kidnapping_abduction,
        population_benchmark: record.population_benchmark ?? null,
        rate_per_lakh: record.rate_per_lakh ?? null,
        safety_index_baseline: record.safety_index_baseline,
        source_attribution: record.source_attribution,
      },
      create: {
        state_ut: record.state_ut,
        district_city: record.district_city,
        geographic_level: record.geographic_level,
        year: record.year,
        violent_crime_count: record.violent_crime_count,
        crimes_against_women: record.crimes_against_women,
        kidnapping_abduction: record.kidnapping_abduction,
        population_benchmark: record.population_benchmark ?? null,
        rate_per_lakh: record.rate_per_lakh ?? null,
        safety_index_baseline: record.safety_index_baseline,
        source_attribution: record.source_attribution,
      },
    });
  }

  return stats;
}

/**
 * Match a location name or coordinates to a historical crime database record.
 */
export async function getHistoricalCrimeContext(params: {
  locationName?: string;
  lat?: number;
  lng?: number;
}): Promise<HistoricalCrimeContextResult> {
  const { db } = await import("./db.ts");

  // Ensure database has historical records seeded
  const recordCount = await db.historicalCrimeRecord.count();
  if (recordCount === 0) {
    try {
      await seedHistoricalCrimeRecords();
    } catch (seedErr) {
      console.warn("Notice: Auto-seeding historical records encountered error:", seedErr);
    }
  }

  const queryText = (params.locationName || "").toLowerCase();

  // Mapping known geographical patterns to jurisdictions
  let targetCity: string | null = null;
  let targetLevel: "METROPOLITAN" | "DISTRICT" | "STATE" = "METROPOLITAN";

  if (
    queryText.includes("kolkata") ||
    queryText.includes("salt lake") ||
    queryText.includes("sector v") ||
    queryText.includes("new town") ||
    queryText.includes("bidhannagar") ||
    queryText.includes("park street") ||
    (params.lat &&
      params.lat >= 22.4 &&
      params.lat <= 22.8 &&
      params.lng &&
      params.lng >= 88.2 &&
      params.lng <= 88.6)
  ) {
    targetCity = "Kolkata";
  } else if (
    queryText.includes("delhi") ||
    queryText.includes("ncr") ||
    queryText.includes("connaught") ||
    (params.lat &&
      params.lat >= 28.4 &&
      params.lat <= 28.9 &&
      params.lng &&
      params.lng >= 76.9 &&
      params.lng <= 77.4)
  ) {
    targetCity = "Delhi";
  } else if (
    queryText.includes("mumbai") ||
    queryText.includes("bandra") ||
    queryText.includes("andheri") ||
    (params.lat &&
      params.lat >= 18.8 &&
      params.lat <= 19.3 &&
      params.lng &&
      params.lng >= 72.7 &&
      params.lng <= 73.1)
  ) {
    targetCity = "Mumbai";
  } else if (
    queryText.includes("bengaluru") ||
    queryText.includes("bangalore") ||
    queryText.includes("koramangala") ||
    (params.lat &&
      params.lat >= 12.8 &&
      params.lat <= 13.2 &&
      params.lng &&
      params.lng >= 77.4 &&
      params.lng <= 77.8)
  ) {
    targetCity = "Bengaluru";
  } else if (
    queryText.includes("chennai") ||
    (params.lat &&
      params.lat >= 12.9 &&
      params.lat <= 13.2 &&
      params.lng &&
      params.lng >= 80.1 &&
      params.lng <= 80.4)
  ) {
    targetCity = "Chennai";
  } else if (
    queryText.includes("hyderabad") ||
    (params.lat &&
      params.lat >= 17.2 &&
      params.lat <= 17.6 &&
      params.lng &&
      params.lng >= 78.3 &&
      params.lng <= 78.6)
  ) {
    targetCity = "Hyderabad";
  } else if (
    queryText.includes("pune") ||
    (params.lat &&
      params.lat >= 18.4 &&
      params.lat <= 18.7 &&
      params.lng &&
      params.lng >= 73.7 &&
      params.lng <= 74.0)
  ) {
    targetCity = "Pune";
  }

  if (!targetCity) {
    // If no match found, check if query contains any city in DB
    const allRecords = await db.historicalCrimeRecord.findMany({
      select: { district_city: true, geographic_level: true },
    });
    for (const rec of allRecords) {
      if (queryText.includes(rec.district_city.toLowerCase())) {
        targetCity = rec.district_city;
        targetLevel = rec.geographic_level as "METROPOLITAN" | "DISTRICT" | "STATE";
        break;
      }
    }
  }

  // If still no jurisdiction found, return explicit "unavailable"
  if (!targetCity) {
    return {
      availability: "unavailable",
      geographicLevel: null,
      matchedEntity: null,
      stateUt: null,
      reportingYear: null,
      baselineScore: null,
      violentCrimeCount: null,
      crimesAgainstWomenCount: null,
      ratePerLakh: null,
      sourceAttribution: null,
      explanation:
        "No official NCRB historical crime benchmark available for this specific jurisdiction.",
      limitations: [
        "Historical records available only for major Indian Metropolitan cities and state aggregates.",
        "Area-level crime counts are not assumed to represent hyper-local street-level danger.",
      ],
    };
  }

  // Fetch record from DB
  const record = await db.historicalCrimeRecord.findFirst({
    where: {
      district_city: { equals: targetCity, mode: "insensitive" },
    },
    orderBy: { year: "desc" },
  });

  if (!record) {
    return {
      availability: "unavailable",
      geographicLevel: null,
      matchedEntity: targetCity,
      stateUt: null,
      reportingYear: null,
      baselineScore: null,
      violentCrimeCount: null,
      crimesAgainstWomenCount: null,
      ratePerLakh: null,
      sourceAttribution: null,
      explanation: `Historical crime records query for ${targetCity} returned no matching record.`,
      limitations: ["Database record missing for target city."],
    };
  }

  return {
    availability: "available",
    geographicLevel: record.geographic_level as "METROPOLITAN" | "DISTRICT" | "STATE",
    matchedEntity: record.district_city,
    stateUt: record.state_ut,
    reportingYear: record.year,
    baselineScore: record.safety_index_baseline,
    violentCrimeCount: record.violent_crime_count,
    crimesAgainstWomenCount: record.crimes_against_women,
    ratePerLakh: record.rate_per_lakh,
    sourceAttribution: record.source_attribution,
    explanation: `Historical baseline derived from ${record.geographic_level.toLowerCase()} records for ${record.district_city} (${record.year}). Baseline score: ${record.safety_index_baseline.toFixed(1)}/100.`,
    limitations: [
      `Geographic resolution: ${record.geographic_level} level (${record.district_city}, ${record.state_ut}).`,
      "NCRB statistics reflect annual aggregate reporting, not real-time or street-level hazard.",
    ],
  };
}
