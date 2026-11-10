import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "backend", "data");
const ANNOTATIONS_FILE = path.join(DATA_DIR, "news_annotations.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ground truth human annotations mapped by known URLs / titles from real stored articles
const SEED_ANNOTATIONS = [
  // 1. Salt Lake Karunamoyee Harassment (Group 1 - 2 syndicated articles)
  {
    articleId: "13e3dc9d-384f-4fc6-bdb2-e6697d99d9d3",
    articleUrl: "https://timesofindia.indiatimes.com/city/kolkata/salt-lake-incident-coverage-1",
    incidentEntityId: "event-saltlake-karunamoyee-01",
    relevance: "RELEVANT_INCIDENT",
    categories: ["HARASSMENT_STALKING"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T10:00:00Z",
    reviewerNotes: "Verified recent commuter stalking complaint near Karunamoyee metro.",
    isReviewed: true,
  },
  {
    articleId: "0fe37f85-62f9-453b-aecd-ca870d88dbdb",
    articleUrl: "https://indianexpress.com/article/cities/kolkata/salt-lake-incident-coverage-2",
    incidentEntityId: "event-saltlake-karunamoyee-01", // SAME GROUP
    relevance: "RELEVANT_INCIDENT",
    categories: ["HARASSMENT_STALKING"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T10:05:00Z",
    reviewerNotes: "Syndicated report of Karunamoyee stalking incident.",
    isReviewed: true,
  },

  // 2. EM Bypass Ruby Crossing Eve-teasing (Group 2)
  {
    articleId: "ee64fc9a-d963-4c54-99b0-2b5a5fa9123a",
    articleUrl: "https://indiatoday.in/crime/kolkata-incident-admin-preservation-test",
    incidentEntityId: "event-ruby-crossing-02",
    relevance: "RELEVANT_INCIDENT",
    categories: ["HARASSMENT_STALKING"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T10:15:00Z",
    reviewerNotes: "Eve-teasing near cab stand at Ruby Crossing.",
    isReviewed: true,
  },

  // 3. Raiganj Missing Girl Tragedy (Group 3 - 2 syndicated articles)
  {
    articleId: "6ebac511-7990-4fb3-91e3-b9a204f5c203",
    articleUrl:
      "https://timesofindia.indiatimes.com/city/kolkata/missing-13-year-old-girl-found-dead-at-raiganj-forest-family-alleges-rape/articleshow/135612879.cms",
    incidentEntityId: "event-raiganj-tragedy-03",
    relevance: "RELEVANT_INCIDENT",
    categories: ["HOMICIDE_VIOLENCE", "SEXUAL_ASSAULT"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T11:00:00Z",
    reviewerNotes:
      "Active investigation of missing teenager body recovery and alleged assault in Raiganj.",
    isReviewed: true,
  },
  {
    articleId: "301aeb84-86e3-43f2-94bb-e949f0e7834c",
    articleUrl:
      "https://www.lokmattimes.com/national/raiganj-shaken-missing-girls-decomposed-body-found-rape-and-murder-suspected-a001-w02/",
    incidentEntityId: "event-raiganj-tragedy-03", // SAME GROUP
    relevance: "RELEVANT_INCIDENT",
    categories: ["HOMICIDE_VIOLENCE", "SEXUAL_ASSAULT"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T11:05:00Z",
    reviewerNotes: "Syndicated coverage of Raiganj incident.",
    isReviewed: true,
  },

  // 4. Navi Mumbai Kidnapping Rescue (Group 4)
  {
    articleId: "07f9bf17-5bf8-4861-bf44-03acf22f5564",
    articleUrl:
      "https://timesofindia.indiatimes.com/city/gurgaon/11-year-old-kidnapped-by-tenant-rescued-from-navi-mumbai-after-45-day-search/articleshow/135619360.cms",
    incidentEntityId: "event-navimumbai-rescue-04",
    relevance: "RELEVANT_INCIDENT",
    categories: ["KIDNAPPING_TRAFFICKING"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T11:15:00Z",
    reviewerNotes: "Recent rescue of kidnapped minor girl by police.",
    isReviewed: true,
  },

  // 5. Rajkot School Student Abduction & Assault (Group 5)
  {
    articleId: "bc97d17b-4f15-4512-ab26-f87902bed3b6",
    articleUrl:
      "https://timesofindia.indiatimes.com/city/rajkot/girl-returning-from-school-abducted-raped-inside-suv/articleshow/135584018.cms",
    incidentEntityId: "event-rajkot-abduction-05",
    relevance: "RELEVANT_INCIDENT",
    categories: ["KIDNAPPING_TRAFFICKING", "SEXUAL_ASSAULT"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T11:30:00Z",
    reviewerNotes: "Active crime investigation in Rajkot.",
    isReviewed: true,
  },

  // 6. Jharkhand Matrimonial Harassment & Dowry Coercion (Group 6)
  {
    articleId: "bf68ff5e-4a85-43a8-8e51-237a7697a46e",
    articleUrl:
      "https://www.indiatoday.in/india/story/jharkhand-ramgarh-woman-alleges-dowry-harassment-coercion-by-in-laws-3034184-2026-11-07",
    incidentEntityId: "event-jharkhand-dowry-06",
    relevance: "RELEVANT_INCIDENT",
    categories: ["DOMESTIC_DOWRY"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T12:00:00Z",
    reviewerNotes: "Domestic violence and dowry harassment complaint in Ramgarh.",
    isReviewed: true,
  },

  // 7. Bengaluru Family Murder Case (Group 7 - 3 articles on same crime)
  {
    articleId: "b1c83c4b-af66-4058-9c44-25790e6a3a92",
    articleUrl:
      "https://www.thehindu.com/news/cities/bangalore/bengaluru-man-held-for-allegedly-killing-wife-and-six-members-of-her-family/article71672781.ece",
    incidentEntityId: "event-bengaluru-murders-07",
    relevance: "RELEVANT_INCIDENT",
    categories: ["HOMICIDE_VIOLENCE", "DOMESTIC_DOWRY"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T12:15:00Z",
    reviewerNotes: "Homicide case in Bengaluru involving domestic dispute.",
    isReviewed: true,
  },
  {
    articleId: "770bff99-184d-4f07-8872-c6d7fdb456a5",
    articleUrl:
      "https://www.thehindu.com/news/cities/bangalore/a-missing-persons-complaint-that-unravelled-bengalurus-seven-murders/article71675640.ece",
    incidentEntityId: "event-bengaluru-murders-07", // SAME GROUP
    relevance: "RELEVANT_INCIDENT",
    categories: ["HOMICIDE_VIOLENCE"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T12:20:00Z",
    reviewerNotes: "Follow-up coverage on Bengaluru investigation.",
    isReviewed: true,
  },
  {
    articleId: "edd2ebc0-4716-4ddd-8655-776c1638f334",
    articleUrl:
      "https://www.thehindu.com/news/cities/bangalore/minor-daughter-allegedly-helped-father-pack-dispose-of-bodies/article71675059.ece",
    incidentEntityId: "event-bengaluru-murders-07", // SAME GROUP
    relevance: "RELEVANT_INCIDENT",
    categories: ["HOMICIDE_VIOLENCE"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T12:25:00Z",
    reviewerNotes: "Forensic details of Bengaluru homicide case.",
    isReviewed: true,
  },

  // 8. Vrindavan Indradev Case (Group 8)
  {
    articleId: "f886f997-84c6-4c33-8ce7-05add2a19bdb",
    articleUrl:
      "https://www.ndtv.com/india-news/i-am-god-obey-me-woman-accuses-vrindavan-based-preacher-indradev-maharaj-of-sexual-assault-12297582#publisher=newsstand",
    incidentEntityId: "event-vrindavan-indradev-08",
    relevance: "RELEVANT_INCIDENT",
    categories: ["SEXUAL_ASSAULT"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T12:40:00Z",
    reviewerNotes: "FIR registered alleging sexual assault by preacher.",
    isReviewed: true,
  },

  // 9. Kochi Doctor Extortion & Alleged Assault (Group 9 - 2 articles)
  {
    articleId: "80f4cf51-d5a6-4a6e-8ba9-2ea819368375",
    articleUrl:
      "https://timesofindia.indiatimes.com/city/kochi/kochi-doctor-was-lured-to-flat-robbed-by-2-actors-now-faces-sexual-assault-charge/articleshow/135602909.cms",
    incidentEntityId: "event-kochi-actors-09",
    relevance: "RELEVANT_INCIDENT",
    categories: ["SEXUAL_ASSAULT"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T13:00:00Z",
    reviewerNotes: "Counter-allegation and extortion inquiry in Kochi.",
    isReviewed: true,
  },
  {
    articleId: "f34950a5-f1f3-49bd-98d7-ec5f775a7011",
    articleUrl:
      "https://indianexpress.com/article/india/malayalam-actor-athulya-chandra-arrested-kochi-extortion-rape-case-10953442/",
    incidentEntityId: "event-kochi-actors-09", // SAME GROUP
    relevance: "RELEVANT_INCIDENT",
    categories: ["SEXUAL_ASSAULT"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T13:05:00Z",
    reviewerNotes: "Arrests in Kochi extortion and assault case.",
    isReviewed: true,
  },

  // 10. Historical Case: Fast-Track Court Acquittal (Group 10)
  {
    articleId: "96bcf7ef-3ac3-41f0-9ef2-92077cdc7e43",
    articleUrl:
      "https://www.tribuneindia.com/news/chandigarh/chandigarhs-fast-track-court-acquits-youth-in-pocso-case-after-prosecution-fails-to-prove-charges/",
    incidentEntityId: "case-chandigarh-court-10",
    relevance: "HISTORICAL_CASE",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T13:20:00Z",
    reviewerNotes: "Court verdict in historical trial; not a recent incident.",
    isReviewed: true,
  },

  // 11. Historical Case: Deoband Police Thana Gangrape 20-yr Sentencing (Group 11)
  {
    articleId: "f409b062-d4f0-46b4-a7ea-ab49ebbbe931",
    articleUrl:
      "https://timesofindia.indiatimes.com/city/meerut/ex-co-inspector-get-20yrs-jail-for-gang-rape-at-deoband-thana/articleshow/135616742.cms",
    incidentEntityId: "case-deoband-trial-11",
    relevance: "HISTORICAL_CASE",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T13:30:00Z",
    reviewerNotes: "Sentencing by sessions court for decades-old case.",
    isReviewed: true,
  },

  // 12. Historical Case: Surat Child Rape Conviction Sentencing (Group 12)
  {
    articleId: "c649d603-5726-49b2-b8e1-e779bbb19e4b",
    articleUrl:
      "https://timesofindia.indiatimes.com/city/surat/man-who-raped-14-year-old-gets-20-years/articleshow/135617711.cms",
    incidentEntityId: "case-surat-conviction-12",
    relevance: "HISTORICAL_CASE",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T13:40:00Z",
    reviewerNotes: "Court sentencing verdict; older occurrence.",
    isReviewed: true,
  },

  // 13. Historical Case: Vadodara Rapist Sentenced to Life (Group 13)
  {
    articleId: "fbb29e47-4684-48b6-bed4-7de2e13b6b53",
    articleUrl:
      "https://timesofindia.indiatimes.com/city/vadodara/six-year-olds-rapist-sentenced-to-life/articleshow/135584135.cms",
    incidentEntityId: "case-vadodara-sentencing-13",
    relevance: "HISTORICAL_CASE",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T13:50:00Z",
    reviewerNotes: "Final sentencing delivered in trial.",
    isReviewed: true,
  },

  // 14. Historical Case: Food Delivery Worker 20 Yrs RI (Group 14)
  {
    articleId: "018e2c52-784a-4eed-94f5-2ce2a71360a8",
    articleUrl:
      "https://timesofindia.indiatimes.com/city/meerut/food-delivery-worker-gets-20-years-ri-for-abducting-raping-6-year-old/articleshow/135582754.cms",
    incidentEntityId: "case-meerut-conviction-14",
    relevance: "HISTORICAL_CASE",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T14:00:00Z",
    reviewerNotes: "Judicial verdict closing past prosecution.",
    isReviewed: true,
  },

  // 15. Policy / Legal Rights: NCW Chief on Safe Cabs & Transit (Group 15)
  {
    articleId: "0746de71-24e4-4551-8aec-708395dec47d",
    articleUrl:
      "https://economictimes.indiatimes.com/news/india/women-must-feel-safe-using-cabs-for-worry-free-career-ncw-chief-says-report/articleshow/135595153.cms",
    incidentEntityId: "policy-ncw-cab-safety-15",
    relevance: "POLICY_LEGAL",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T14:15:00Z",
    reviewerNotes:
      "Institutional statement by National Commission for Women on public cab safety standards.",
    isReviewed: true,
  },

  // 16. Policy / Legal Rights: Special Public Prosecutors appointed in POCSO (Group 16)
  {
    articleId: "5b1fbf56-f206-4aef-a8e7-39ced323d815",
    articleUrl:
      "https://www.thehindu.com/news/national/tamil-nadu/special-public-prosecutors-appointed-to-conduct-trial-in-pocso-act-cases-against-veeramani/article71675111.ece",
    incidentEntityId: "policy-spp-appointment-16",
    relevance: "POLICY_LEGAL",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T14:30:00Z",
    reviewerNotes: "Administrative judicial order regarding appointment of prosecutors.",
    isReviewed: true,
  },

  // 17. General Advice / Opinion: Transit Guidelines (Group 17)
  {
    articleId: "advice-transit-01",
    articleUrl: "https://verified-news.local/advice-night-transit-tips",
    incidentEntityId: "advice-transit-guidelines-17",
    relevance: "GENERAL_ADVICE",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T14:45:00Z",
    reviewerNotes: "Practical commuter guidelines and precautions; not an incident.",
    isReviewed: true,
  },

  // 18. Statistics Report: NCRB Crime in India (Group 18)
  {
    articleId: "stats-ncrb-01",
    articleUrl: "https://verified-news.local/ncrb-annual-crime-statistics-2025",
    incidentEntityId: "stats-ncrb-annual-18",
    relevance: "STATISTICS_REPORT",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T15:00:00Z",
    reviewerNotes: "National aggregate statistics on crimes against women.",
    isReviewed: true,
  },

  // 19. Unrelated News: CASA St. Pete Florida Scavenger Hunt (Group 19)
  {
    articleId: "cecc5e0d-6016-4a8c-b50d-3d230b618441",
    articleUrl:
      "https://patch.com/florida/stpete/casa-scavenger-hunt-turns-st-pete-citywide-adventure-cause",
    incidentEntityId: "unrelated-florida-hunt-19",
    relevance: "UNRELATED",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T15:15:00Z",
    reviewerNotes:
      "US Florida community scavenger hunt event; unrelated to safety incidents in India.",
    isReviewed: true,
  },

  // 20. Unrelated News: Celebrity Panache Bio (Group 20)
  {
    articleId: "904f513b-543a-4bc9-ab7a-c30bf98a3033",
    articleUrl:
      "https://economictimes.indiatimes.com/magazines/panache/russell-brand-a-rape-and-sexual-assault-convict-has-been-a-drug-and-alcohol-addict-in-the-past-heres-what-we-know-about-his-notorious-past/articleshow/135597623.cms",
    incidentEntityId: "unrelated-celebrity-bio-20",
    relevance: "UNRELATED",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T15:30:00Z",
    reviewerNotes: "Foreign celebrity gossip / biography; not an actionable local incident.",
    isReviewed: true,
  },

  // 21. Insufficient Information: Short Fragment (Group 21)
  {
    articleId: "insufficient-fragment-01",
    articleUrl: "https://verified-news.local/brief-fragment-test-21",
    incidentEntityId: "insufficient-fragment-21",
    relevance: "INSUFFICIENT_INFO",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T15:45:00Z",
    reviewerNotes: "Truncated headline fragment without actionable narrative.",
    isReviewed: true,
  },

  // 22. Multilingual Hindi Relevant Incident: Gorakhpur Stalking Arrest (Group 22)
  {
    articleId: "hi-incident-gorakhpur-01",
    articleUrl: "https://aajtak.in/crime/gorakhpur-stalking-arrest-test-22",
    incidentEntityId: "event-gorakhpur-stalking-22",
    relevance: "RELEVANT_INCIDENT",
    categories: ["HARASSMENT_STALKING"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T16:00:00Z",
    reviewerNotes: "गोरखपुर में छात्रा से छेड़छाड़ और पीछा करने का मामला, पुलिस ने दर्ज किया केस।",
    isReviewed: true,
  },

  // 23. Multilingual Bengali Relevant Incident: Jadavpur Harassment Case (Group 23)
  {
    articleId: "test-incident-privacy-eval",
    articleUrl: "https://anandabazar.com/west-bengal/kolkata/jadavpur-privacy-test-5",
    incidentEntityId: "event-jadavpur-harassment-23",
    relevance: "RELEVANT_INCIDENT",
    categories: ["HARASSMENT_STALKING"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T16:15:00Z",
    reviewerNotes: "যাদবপুর বিশ্ববিদ্যালয় সংলগ্ন এলাকায় তরুণীকে হেনস্থার অভিযোগ।",
    isReviewed: true,
  },

  // 24. Multilingual Bengali Cyber Harassment: Gariahat Online Stalking (Group 24)
  {
    articleId: "test-incident-manual-entry",
    articleUrl: "https://eisamay.com/kolkata/cyber-stalking-manual-test-3",
    incidentEntityId: "event-gariahat-cyber-24",
    relevance: "RELEVANT_INCIDENT",
    categories: ["CYBER_HARASSMENT"],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T16:30:00Z",
    reviewerNotes: "সোশ্যাল মিডিয়ায় অশালীন বার্তা এবং ছবি বিকৃত করার অভিযোগ।",
    isReviewed: true,
  },

  // 25. Multilingual Hindi Policy: UP Women Safety Mission Shakti Scheme (Group 25)
  {
    articleId: "hi-policy-mission-shakti-25",
    articleUrl: "https://livehindustan.com/uttar-pradesh/mission-shakti-safety-scheme-25",
    incidentEntityId: "policy-mission-shakti-25",
    relevance: "POLICY_LEGAL",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T16:45:00Z",
    reviewerNotes: "मिशन शक्ति के तहत महिला सुरक्षा और हेल्पलाइन नंबर 1090 का विस्तार।",
    isReviewed: true,
  },

  // 26. Multilingual Bengali Historical Case: High Court 2018 Appeal Verdict (Group 26)
  {
    articleId: "bn-court-appeal-26",
    articleUrl: "https://anandabazar.com/west-bengal/calcutta-high-court-2018-appeal-verdict-26",
    incidentEntityId: "case-calcutta-highcourt-26",
    relevance: "HISTORICAL_CASE",
    categories: [],
    reviewedBy: "admin-evaluator",
    reviewedAt: "2026-11-08T17:00:00Z",
    reviewerNotes: "২০১৮ সালের পুরোনো মামলায় কলকাতা হাইকোর্টের ডিভিশন বেঞ্চের রায়।",
    isReviewed: true,
  },
];

function isSyntheticUrl(url) {
  if (!url) return false;
  const lower = url.toLowerCase();
  return (
    lower.includes("manual-test") ||
    lower.includes("-test-") ||
    lower.endsWith("-test") ||
    lower.includes("test-incident") ||
    lower.includes(".local") ||
    lower.includes("salt-lake-incident-coverage-") ||
    lower.includes("admin-preservation-test") ||
    lower.includes("example.com")
  );
}

// Quarantine/exclude synthetic and test items so only genuine news annotations are seeded
const GENUINE_SEED_ANNOTATIONS = SEED_ANNOTATIONS.filter(
  (a) => !isSyntheticUrl(a.articleUrl) && !a.articleId?.startsWith("test-"),
);

fs.writeFileSync(ANNOTATIONS_FILE, JSON.stringify(GENUINE_SEED_ANNOTATIONS, null, 2), "utf-8");
console.log(
  `[SUCCESS] Seeded ${GENUINE_SEED_ANNOTATIONS.length} verified genuine annotations to ${ANNOTATIONS_FILE} (${SEED_ANNOTATIONS.length - GENUINE_SEED_ANNOTATIONS.length} synthetic test items excluded)`,
);
