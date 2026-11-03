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
