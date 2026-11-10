export type SafetyNewsCategory =
  "BRIEFING" | "LEGAL_RIGHTS" | "TRANSIT" | "ADVISORY" | "POLICY" | "COMMUNITY";

export type SafetyNewsStatus = "PUBLISHED" | "DRAFT" | "PENDING_REVIEW" | "REJECTED" | "ARCHIVED";

export type IncidentCategory =
  | "ALL"
  | "SEXUAL_ASSAULT"
  | "HARASSMENT_STALKING"
  | "DOMESTIC_DOWRY"
  | "KIDNAPPING_TRAFFICKING"
  | "CYBER_HARASSMENT"
  | "HOMICIDE_VIOLENCE"
  | "ADVISORY_INVESTIGATION";

export interface IncidentInfo {
  code: IncidentCategory;
  label: string;
}

export interface IngestedArticle {
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  thumbnailUrl?: string | null;
  locationTag: string;
  category: SafetyNewsCategory;
  contentWarning?: string | null;
  sourceType: string;
  providerId?: string | null;
  publishedAt: Date;
  status: SafetyNewsStatus;
  incidentCategory?: IncidentCategory;
  incidentLabel?: string;
  language?: "en" | "hi" | "bn";
  isDelayed?: boolean;
  state?: string | null;
  city?: string | null;
}

export interface SyncResult {
  success: boolean;
  importedCount: number;
  existingCount: number;
  totalNow: number;
  lastSyncedAt: string;
  message: string;
  providersQueried: string[];
}

/**
 * Complete list of all 28 Indian States and 8 Union Territories with major cities and districts.
 */
export const INDIAN_STATES_AND_UTS = [
  // 28 States
  {
    state: "Andhra Pradesh",
    cities: [
      "amaravati",
      "visakhapatnam",
      "vijayawada",
      "guntur",
      "tirupati",
      "kurnool",
      "nellore",
      "kakinada",
      "rajahmundry",
    ],
    hindiNames: ["आंध्र प्रदेश"],
  },
  {
    state: "Arunachal Pradesh",
    cities: ["itanagar", "naharlagun", "pasighat", "tawang", "ziro"],
    hindiNames: ["अरुणाचल प्रदेश"],
  },
  {
    state: "Assam",
    cities: [
      "guwahati",
      "dispur",
      "silchar",
      "dibrugarh",
      "jorhat",
      "nagaon",
      "tezpur",
      "tinsukia",
    ],
    hindiNames: ["असम"],
  },
  {
    state: "Bihar",
    cities: [
      "patna",
      "gaya",
      "bhagalpur",
      "muzaffarpur",
      "purnia",
      "darbhanga",
      "bihar sharif",
      "arrah",
      "begusarai",
      "katihar",
    ],
    hindiNames: ["बिहार", "पटना"],
  },
  {
    state: "Chhattisgarh",
    cities: ["raipur", "bilaspur", "durg", "bhilai", "korba", "rajnandgaon", "jagdalpur"],
    hindiNames: ["छत्तीसगढ़", "रायपुर"],
  },
  {
    state: "Goa",
    cities: ["panaji", "margao", "vasco da gama", "mapusa", "ponda"],
    hindiNames: ["गोवा"],
  },
  {
    state: "Gujarat",
    cities: [
      "ahmedabad",
      "surat",
      "vadodara",
      "rajkot",
      "bhavnagar",
      "jamnagar",
      "gandhinagar",
      "junagadh",
      "anand",
    ],
    hindiNames: ["गुजरात", "अहमदाबाद", "सूरत"],
  },
  {
    state: "Haryana",
    cities: [
      "gurugram",
      "gurgaon",
      "faridabad",
      "panipat",
      "ambala",
      "yamunanagar",
      "rohtak",
      "hisar",
      "karnal",
      "sonipat",
      "panchkula",
    ],
    hindiNames: ["हरियाणा", "गुरुग्राम", "फरीदाबाद"],
  },
  {
    state: "Himachal Pradesh",
    cities: ["shimla", "dharamshala", "mandi", "solan", "kullu", "manali", "bilaspur"],
    hindiNames: ["हिमाचल प्रदेश", "शिमला"],
  },
  {
    state: "Jharkhand",
    cities: ["ranchi", "jamshedpur", "dhanbad", "bokaro", "deoghar", "hazaribagh", "giridih"],
    hindiNames: ["झारखंड", "रांची"],
  },
  {
    state: "Karnataka",
    cities: [
      "bengaluru",
      "bangalore",
      "mysuru",
      "mysore",
      "hubballi",
      "dharwad",
      "mangaluru",
      "mangalore",
      "belagavi",
      "kalaburagi",
      "udupi",
      "davangere",
      "ballari",
    ],
    hindiNames: ["कर्नाटक", "बेंगलुरु", "बैंगलोर"],
  },
  {
    state: "Kerala",
    cities: [
      "thiruvananthapuram",
      "kochi",
      "cochin",
      "kozhikode",
      "calicut",
      "thrissur",
      "kollam",
      "kannur",
      "kottayam",
      "alappuzha",
      "palakkad",
      "malappuram",
    ],
    hindiNames: ["केरल", "कोच्चि"],
  },
  {
    state: "Madhya Pradesh",
    cities: [
      "bhopal",
      "indore",
      "gwalior",
      "jabalpur",
      "ujjain",
      "sagar",
      "rewa",
      "satna",
      "ratlam",
    ],
    hindiNames: ["मध्य प्रदेश", "भोपाल", "इंदौर", "ग्वालियर", "जबलपुर"],
  },
  {
    state: "Maharashtra",
    cities: [
      "mumbai",
      "pune",
      "nagpur",
      "thane",
      "nashik",
      "aurangabad",
      "chhatrapati sambhajinagar",
      "navi mumbai",
      "solapur",
      "kolhapur",
      "amravati",
      "kalyan",
    ],
    hindiNames: ["महाराष्ट्र", "मुंबई", "पुणे", "नागपुर", "ठाणे"],
  },
  {
    state: "Manipur",
    cities: ["imphal", "churachandpur", "thoubal", "bishnupur"],
    hindiNames: ["मणिपुर", "इम्फाल"],
  },
  {
    state: "Meghalaya",
    cities: ["shillong", "tura", "jowai"],
    hindiNames: ["मेघालय", "शिलांग"],
  },
  {
    state: "Mizoram",
    cities: ["aizawl", "lunglei", "champhai"],
    hindiNames: ["मिजोरम"],
  },
  {
    state: "Nagaland",
    cities: ["kohima", "dimapur", "mokokchung"],
    hindiNames: ["नागालैंड"],
  },
  {
    state: "Odisha",
    cities: ["bhubaneswar", "cuttack", "rourkela", "puri", "sambalpur", "balasore", "berhampur"],
    hindiNames: ["ओडिशा", "भुवनेश्वर"],
  },
  {
    state: "Punjab",
    cities: [
      "ludhiana",
      "amritsar",
      "jalandhar",
      "patiala",
      "bathinda",
      "mohali",
      "pathankot",
      "hoshiarpur",
    ],
    hindiNames: ["पंजाब", "लुधियाना", "अमृतसर", "जालंधर"],
  },
  {
    state: "Rajasthan",
    cities: [
      "jaipur",
      "jodhpur",
      "kota",
      "bikaner",
      "ajmer",
      "udaipur",
      "bhilwara",
      "alwar",
      "sikar",
      "bharatpur",
    ],
    hindiNames: ["राजस्थान", "जयपुर", "जोधपुर", "कोटा", "उदयपुर"],
  },
  {
    state: "Sikkim",
    cities: ["gangtok", "namchi", "gyalshing"],
    hindiNames: ["सिक्किम"],
  },
  {
    state: "Tamil Nadu",
    cities: [
      "chennai",
      "madras",
      "coimbatore",
      "madurai",
      "tiruchirappalli",
      "trichy",
      "salem",
      "tirunelveli",
      "tiruppur",
      "vellore",
      "erode",
      "thoothukudi",
    ],
    hindiNames: ["तमिलनाडु", "चेन्नई"],
  },
  {
    state: "Telangana",
    cities: [
      "hyderabad",
      "warangal",
      "nizamabad",
      "karimnagar",
      "khammam",
      "secunderabad",
      "ramagundam",
    ],
    hindiNames: ["तेलंगाना", "हैदराबाद"],
  },
  {
    state: "Tripura",
    cities: ["agartala", "dharmanagar", "udaipur"],
    hindiNames: ["त्रिपुरा", "अगरतला"],
  },
  {
    state: "Uttar Pradesh",
    cities: [
      "lucknow",
      "kanpur",
      "varanasi",
      "kashi",
      "agra",
      "noida",
      "greater noida",
      "ghaziabad",
      "prayagraj",
      "allahabad",
      "meerut",
      "bareilly",
      "aligarh",
      "moradabad",
      "gorakhpur",
      "firozabad",
      "jhansi",
      "muzaffarnagar",
      "mathura",
      "ayodhya",
      "hathras",
      "unnao",
      "shahjahanpur",
    ],
    hindiNames: [
      "उत्तर प्रदेश",
      "लखनऊ",
      "कानपुर",
      "वाराणसी",
      "आगरा",
      "नोएडा",
      "गाजियाबाद",
      "प्रयागराज",
      "मेरठ",
      "गोरखपुर",
    ],
  },
  {
    state: "Uttarakhand",
    cities: [
      "dehradun",
      "haridwar",
      "roorkee",
      "haldwani",
      "nainital",
      "rishikesh",
      "rudrapur",
      "kashipur",
    ],
    hindiNames: ["उत्तराखंड", "देहरादून", "हरिद्वार", "ऋषिकेश"],
  },
  {
    state: "West Bengal",
    cities: [
      "kolkata",
      "calcutta",
      "howrah",
      "durgapur",
      "asansol",
      "siliguri",
      "salt lake",
      "new town",
      "barasat",
      "belgharia",
      "barrackpore",
      "kalyani",
      "krishnanagar",
      "ranaghat",
      "shantipur",
      "serampore",
      "chandannagar",
      "chinsurah",
      "bardhaman",
      "darjeeling",
      "kalimpong",
      "jalpaiguri",
      "alipurduar",
      "cooch behar",
      "raiganj",
      "balurghat",
      "malda",
      "maldah",
      "baharampur",
      "purulia",
      "bankura",
      "kharagpur",
      "medinipur",
      "midnapore",
      "jhargram",
      "haldia",
      "tamluk",
      "diamond harbour",
    ],
    hindiNames: ["पश्चिम बंगाल", "कोलकाता", "हावड़ा"],
  },

  // 8 Union Territories
  {
    state: "Andaman and Nicobar Islands",
    cities: ["port blair"],
    hindiNames: ["अंडमान और निकोबार"],
  },
  {
    state: "Chandigarh",
    cities: ["chandigarh"],
    hindiNames: ["चंडीगढ़"],
  },
  {
    state: "Dadra and Nagar Haveli and Daman and Diu",
    cities: ["daman", "diu", "silvassa"],
    hindiNames: ["दमन और दीव"],
  },
  {
    state: "Delhi",
    cities: [
      "delhi",
      "new delhi",
      "ncr",
      "delhi ncr",
      "rohini",
      "dwarka",
      "saket",
      "connaught place",
    ],
    hindiNames: ["दिल्ली", "नई दिल्ली"],
  },
  {
    state: "Jammu and Kashmir",
    cities: ["srinagar", "jammu", "anantnag", "baramulla", "udhampur", "kathua"],
    hindiNames: ["जम्मू और कश्मीर", "श्रीनगर", "जम्मू"],
  },
  {
    state: "Ladakh",
    cities: ["leh", "kargil"],
    hindiNames: ["लद्दाख", "लेह"],
  },
  {
    state: "Lakshadweep",
    cities: ["kavaratti", "agatti"],
    hindiNames: ["लक्षद्वीप"],
  },
  {
    state: "Puducherry",
    cities: ["puducherry", "pondicherry", "karaikal", "mahe", "yanam"],
    hindiNames: ["पुडुचेरी", "पांडिचेरी"],
  },
];

/**
 * Decodes common HTML / XML character entities into readable typography.
 */
export function decodeHtmlEntities(str: string): string {
  if (!str) return "";
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&ndash;/g, "-")
    .replace(/&mdash;/g, "—")
    .replace(/&hellip;/g, "...")
    .replace(/&#(\d+);/g, (_, codeStr) => {
      const code = parseInt(codeStr, 10);
      return !isNaN(code) ? String.fromCharCode(code) : "";
    });
}

/**
 * Strips HTML tags and collapses redundant whitespace.
 */
export function stripHtmlTags(str: string): string {
  if (!str) return "";
  return decodeHtmlEntities(
    str
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

/**
 * Detects language: "hi" (Hindi Devanagari), "bn" (Bengali), or "en" (English/default).
 */
export function detectLanguage(text: string): "en" | "hi" | "bn" {
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0980-\u09FF]/.test(text)) return "bn";
  return "en";
}

/**
 * Identifies whether an article reports on an incident in an overseas country or foreign city,
 * without Indian jurisdiction or connection.
 */
export function isOverseasArticle(title: string, summary: string, sourceName?: string): boolean {
  const articleText = `${title} ${summary}`.toLowerCase();

  const hasStrongIndiaAnchorInText =
    /\b(india|indian|bharat|delhi|mumbai|kolkata|chennai|bengaluru|hyderabad|lucknow|uttar pradesh|kerala|maharashtra|west bengal|bihar|punjab|gujarat|rajasthan|haryana|assam|odisha|bns|ipc 376|pocso|fir registered|cbi|ncw|supreme court of india|high court of|police station|all-india|pan-india)\b/i.test(
      articleText,
    );

  const foreignLocationRegex =
    /\b(winston-salem|florida|california|texas|new york|ohio|chicago|los angeles|houston|dallas|phoenix|atlanta|miami|seattle|boston|philadelphia|denver|san francisco|united states|usa|\bu\.s\.a?\b|united kingdom|\bu\.k\.\b|great britain|london|birmingham|manchester|scotland|wales|australia|sydney|melbourne|brisbane|perth|adelaide|canada|toronto|vancouver|montreal|pakistan|lahore|karachi|islamabad|bangladesh|dhaka|colombo|paris|berlin|madrid|rome|tokyo|beijing|johannesburg|south africa)\b/i;

  const hasForeignLocation = foreignLocationRegex.test(articleText);

  if (hasForeignLocation && !hasStrongIndiaAnchorInText) {
    return true;
  }

  const foreignPublishers =
    /\b(winston-salem journal|bbc|cnn|the guardian|reuters|new york times|washington post|fox news|associated press|bloomberg|forbes|nbc|cbs|abc news|the sydney morning herald|the age|toronto star|dawn)\b/i;

  const isForeignSource = sourceName ? foreignPublishers.test(sourceName) : false;
  if (isForeignSource && !hasStrongIndiaAnchorInText) {
    return true;
  }

  return false;
}

/**
 * Determines whether an article is contextually relevant to crimes and safety incidents
 * affecting women and girls across India.
 */
export function isRelevantSafetyArticle(
  title: string,
  summary: string,
  sourceName?: string,
): boolean {
  const combined = `${title} ${summary}`.toLowerCase();

  if (isOverseasArticle(title, summary, sourceName)) {
    return false;
  }

  const isExcludedGeneral =
    /\b(cricket|football|nfl|nba|ipl|premier league|champions league|test match|innings|wicket|touchdown|box office|movie review|cryptocurrency|bitcoin|nasdaq|dividend)\b/i.test(
      combined,
    );

  const isDirectInitiativeOrCrime =
    /\b(posh act|pocso|nirbhaya fund|one stop centre|national commission for women|\bncw\b|women helpline|1091 helpline|181 helpline|pink booth|pink bus|pink shuttle|domestic violence act|women safety|women's safety|violence against women|harassment of women|crimes against women|rape|gangrape|sexual assault|molestation|eve-teasing|acid attack|dowry death|dowry harassment|cyberstalking|anti-stalking)\b/i.test(
      combined,
    ) ||
    /(महिला सुरक्षा|दुष्कर्म|बलात्कार|गैंगरेप|छेड़छाड़|यौन उत्पीड़न|घरेलू हिंसा|दहेज|एसिड अटैक|पॉक्सो)/i.test(
      combined,
    );

  if (isExcludedGeneral && !isDirectInitiativeOrCrime) {
    return false;
  }

  if (isDirectInitiativeOrCrime) {
    return true;
  }

  const hasGenderSubject =
    /\b(women|woman|girl|girls|female|females|survivor|survivors|daughter|daughters|mother|mothers|wife|wives|minor girl|female commuter|female commuter|widow|victim|victims)\b/i.test(
      combined,
    ) ||
    /(महिला|महिलाओं|महिलाएं|युवती|युवतियों|लड़की|लड़कियों|बच्ची|बेटी|छात्रा|किशोरी|नारी|स्त्री)/i.test(
      combined,
    ) ||
    /(মহিলা|নারী|মেয়ে|কিশোরী|ছাত্রী)/i.test(combined);

  const hasSafetyContext =
    /\b(rape|gangrape|sexual assault|sexual abuse|molestation|molested|eve-teasing|stalking|stalker|harassment|harassed|assault|violence|abuse|domestic violence|dowry|acid attack|kidnapping|trafficking|murder|murdered|killed|stabbed|homicide|chargesheet|conviction|verdict|ruling|high court|supreme court|police|helpline|safe|safety|safely|transit|transit safety|safe commute|night patrol|self-defense|cyberstalking|deepfake|safe city|pink bus|pink shuttle|pink booth|pocso|posh|bns|ipc|fir)\b/i.test(
      combined,
    ) ||
    /(दुष्कर्म|बलात्कार|गैंगरेप|छेड़छाड़|यौन उत्पीड़न|उत्पीड़न|घरेलू हिंसा|दहेज|एसिड अटैक|अपहरण|तस्करी|हत्या|सुरक्षा|पॉक्सो|चार्जशीट|सजा|गिरफ्तार|अदालत)/i.test(
      combined,
    ) ||
    /(ধর্ষণ|নির্যাতন|শ্লীলতাহানি|যৌন হেনস্থা|গার্হস্থ্য হিংসা|পণ|অপহরণ|খুন|সুরক্ষা)/i.test(
      combined,
    );

  return hasGenderSubject && hasSafetyContext;
}

/**
 * Classifies an article into a specific IncidentCategory with human-readable label.
 */
export function detectIncidentCategory(title: string, summary: string): IncidentInfo {
  const text = `${title} ${summary}`.toLowerCase();

  // 1. Sexual Assault & Rape
  if (
    /\b(rape|gangrape|gang-rape|sexual assault|sexually assaulted|molestation|molested|attempt to rape|sexual violence|sodomy|unnatural sex)\b/i.test(
      text,
    ) ||
    /(दुष्कर्म|बलात्कार|गैंगरेप|यौन शोषण|यौन उत्पीड़न)/i.test(text) ||
    /(ধর্ষণ|যৌন হেনস্থা)/i.test(text)
  ) {
    return {
      code: "SEXUAL_ASSAULT",
      label: "Sexual Assault & Violence",
    };
  }

  // 2. Domestic Violence & Dowry
  if (
    /\b(domestic violence|dowry|dowry death|dowry harassment|cruelty by husband|in-laws|wife beating|domestic abuse|section 498a|498a|protection of women from domestic violence)\b/i.test(
      text,
    ) ||
    /(घरेलू हिंसा|दहेज|दहेज हत्या|दहेज उत्पीड़न)/i.test(text) ||
    /(গার্হস্থ্য হিংসা|পণ)/i.test(text)
  ) {
    return {
      code: "DOMESTIC_DOWRY",
      label: "Domestic & Dowry Violence",
    };
  }

  // 3. Cyberstalking, Online Harassment & Image Abuse
  if (
    /\b(cyberstalking|cyber stalking|deepfake|deepfakes|sextortion|morphed photos|online harassment|cyber bullying|image abuse|blackmail online|leaked video|nude photos|cyber crime against women)\b/i.test(
      text,
    ) ||
    /(साइबर अपराध|डीपफेक|ब्लैकमेल|मॉर्फ्ड फोटो)/i.test(text)
  ) {
    return {
      code: "CYBER_HARASSMENT",
      label: "Cyberstalking & Online Abuse",
    };
  }

  // 4. Kidnapping & Human Trafficking
  if (
    /\b(kidnapping|kidnapped|abduction|abducted|human trafficking|sex trafficking|trafficked|missing girl|minor abducted|lured away|ransom)\b/i.test(
      text,
    ) ||
    /(अपहरण|मानव तस्करी|तस्करी|लापता लड़की)/i.test(text) ||
    /(অপহরণ|পাচার)/i.test(text)
  ) {
    return {
      code: "KIDNAPPING_TRAFFICKING",
      label: "Kidnapping & Trafficking",
    };
  }

  // 5. Sexual Harassment, Stalking, Eve-teasing
  if (
    /\b(harassment|harassed|eve-teasing|eve teasing|stalking|stalked|stalker|voyeurism|catcalling|inappropriate touching|workplace harassment|posh act|outraging modesty)\b/i.test(
      text,
    ) ||
    /(छेड़छाड़|स्टॉकिंग|उत्पीड़न|अश्लील)/i.test(text) ||
    /(শ্লীলতাহানি|উত্যক্ত)/i.test(text)
  ) {
    return {
      code: "HARASSMENT_STALKING",
      label: "Harassment & Stalking",
    };
  }

  // 6. Homicide, Murder, Acid Attack, Severe Physical Violence
  if (
    /\b(murder|murdered|killed|acid attack|honour killing|honor killing|throat slit|stabbed|burned alive|beaten to death|homicide|body found|dead body)\b/i.test(
      text,
    ) ||
    /(हत्या|एसिड अटैक|जिंदा जलाया|चाकू मारकर हत्या|शव मिला)/i.test(text) ||
    /(খুন|অ্যাসিড আক্রমণ)/i.test(text)
  ) {
    return {
      code: "HOMICIDE_VIOLENCE",
      label: "Homicide & Severe Violence",
    };
  }

  // 7. Police Advisories, Court Verdicts & Significant Investigation Updates
  if (
    /\b(advisory|guidelines|police advisory|cbi|chargesheet|conviction|verdict|court verdict|sentenced|life imprisonment|arrested|fir registered|police helpline|ncw notice|sop|ruling|supreme court|high court|pocso court)\b/i.test(
      text,
    ) ||
    /(सलाखों के पीछे|गिरफ्तार|चार्जशीट|सजा|अदालत|दिशा-निर्देश|एडवाइजरी)/i.test(text)
  ) {
    return {
      code: "ADVISORY_INVESTIGATION",
      label: "Advisories & Legal Action",
    };
  }

  return {
    code: "ADVISORY_INVESTIGATION",
    label: "Safety & Legal Updates",
  };
}

/**
 * Detects approximate Indian State, City, and Location Tag from text.
 */
export function detectIndianLocation(
  title: string,
  summary: string,
  sourceName?: string,
): { state: string | null; city: string | null; locationTag: string; isNational: boolean } {
  const combined = `${title} ${summary} ${sourceName || ""}`.toLowerCase();

  for (const entry of INDIAN_STATES_AND_UTS) {
    for (const city of entry.cities) {
      const cityRegex = new RegExp(`\\b${city}\\b`, "i");
      if (cityRegex.test(combined)) {
        const cityFormatted = city
          .split(" ")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");

        if (entry.state === "Delhi") {
          return {
            state: "Delhi",
            city: "Delhi NCR",
            locationTag: "Delhi NCR",
            isNational: false,
          };
        }

        if (entry.state === "Chandigarh") {
          return {
            state: "Chandigarh",
            city: "Chandigarh",
            locationTag: "Chandigarh",
            isNational: false,
          };
        }

        return {
          state: entry.state,
          city: cityFormatted,
          locationTag: `${cityFormatted}, ${entry.state}`,
          isNational: false,
        };
      }
    }

    const stateRegex = new RegExp(`\\b${entry.state}\\b`, "i");
    if (stateRegex.test(combined)) {
      return {
        state: entry.state,
        city: null,
        locationTag: entry.state,
        isNational: false,
      };
    }

    if (entry.hindiNames) {
      for (const hName of entry.hindiNames) {
        if (combined.includes(hName)) {
          return {
            state: entry.state,
            city: null,
            locationTag: entry.state,
            isNational: false,
          };
        }
      }
    }
  }

  const isNational =
    /\b(supreme court|parliament|union government|central government|national commission for women|\bncw\b|pan-india|nationwide|all-india|ministry of women|bns|bharatiya nyaya sanhita)\b/i.test(
      combined,
    );

  if (isNational) {
    return {
      state: null,
      city: null,
      locationTag: "National (All India)",
      isNational: true,
    };
  }

  return {
    state: null,
    city: null,
    locationTag: "Location unspecified",
    isNational: false,
  };
}

export function detectLocationTag(text: string): string {
  const result = detectIndianLocation(text, "");
  return result.locationTag;
}

export function categorizeArticle(title: string, summary: string): SafetyNewsCategory {
  const text = `${title} ${summary}`.toLowerCase();

  if (
    /\b(advisory|alert|warning|caution|helpline|emergency|sos|hotline|police alert|bulletin|notice)\b/i.test(
      text,
    )
  ) {
    return "ADVISORY";
  }

  if (
    /\b(court|judge|bench|verdict|ruling|justice|law|act|section|posh|pocso|bail|chargesheet|conviction|legal|rights|advocate|fir)\b/i.test(
      text,
    )
  ) {
    return "LEGAL_RIGHTS";
  }

  if (
    /\b(transit|metro|bus|cab|taxi|train|station|auto|commute|transport|travel|railway|route|corridor|rickshaw)\b/i.test(
      text,
    )
  ) {
    return "TRANSIT";
  }

  if (
    /\b(policy|scheme|ministry|cabinet|bill|parliament|ordinance|fund|nirbhaya|guidelines|initiative|government plan)\b/i.test(
      text,
    )
  ) {
    return "POLICY";
  }

  if (
    /\b(community|ngo|self-defense|workshop|drive|volunteer|citizen|peer|support group|march)\b/i.test(
      text,
    )
  ) {
    return "COMMUNITY";
  }

  return "BRIEFING";
}

export function detectContentWarning(text: string): string | null {
  const lower = text.toLowerCase();
  if (
    /\b(rape|gangrape|sexual assault|sexual abuse|murder|killed|assaulted|mutilated)\b/i.test(
      lower,
    ) ||
    /(दुष्कर्म|बलात्कार|गैंगरेप|हत्या|यौन शोषण)/i.test(lower)
  ) {
    return "Sensitive: Contains reports of sexual assault or violence.";
  }
  if (
    /\b(domestic violence|dowry death|acid attack)\b/i.test(lower) ||
    /(घरेलू हिंसा|दहेज|एसिड अटैक)/i.test(lower)
  ) {
    return "Sensitive: Reports domestic abuse or gender-based violence.";
  }
  return null;
}

export function sanitizeSensitiveHeadline(title: string): string {
  if (!title) return "";
  let sanitized = title;

  sanitized = sanitized.replace(
    /\b(minor\s+(?:girl|victim|child|daughter)?\s*(?:named|identified as)\s+)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/gi,
    "$1[identity protected]",
  );

  sanitized = sanitized.replace(
    /\b(rape\s+(?:victim|survivor)\s*(?:named|identified as)\s+)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/gi,
    "$1[identity protected]",
  );

  return sanitized;
}

export function getTitleFingerprint(title: string): string {
  if (!title) return "";
  const stopWords = new Set([
    "in",
    "the",
    "a",
    "an",
    "at",
    "to",
    "of",
    "and",
    "case",
    "files",
    "has",
    "been",
    "by",
    "for",
    "on",
    "with",
    "after",
    "is",
    "was",
    "reported",
    "over",
    "from",
    "accused",
    "alleged",
    "near",
    "out",
    "into",
    "as",
    "new",
    "says",
    "court",
    "police",
    "arrests",
    "held",
    "man",
    "woman",
    "girl",
  ]);

  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  const unique = Array.from(new Set(words)).sort();
  return unique.join(" ");
}

export function areTitlesDuplicate(titleA: string, titleB: string): boolean {
  const fpA = getTitleFingerprint(titleA).split(" ").filter(Boolean);
  const fpB = getTitleFingerprint(titleB).split(" ").filter(Boolean);
  if (fpA.length === 0 || fpB.length === 0) return false;

  const setA = new Set(fpA);
  const setB = new Set(fpB);
  let intersection = 0;
  for (const word of setA) {
    if (setB.has(word)) intersection++;
  }
  const union = new Set([...fpA, ...fpB]).size;
  const jaccard = union > 0 ? intersection / union : 0;

  return jaccard >= 0.55 || (intersection >= 4 && Math.min(setA.size, setB.size) <= 6);
}

/**
 * Detects known synthetic, test, or mock URLs.
 */
export function isKnownSyntheticOrTestUrl(url: string): boolean {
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
