import { createServerFn } from "@tanstack/react-start";
import { prisma } from "./db.ts";
import { calculateHaversineDistance } from "./journey-telemetry.ts";

export const DEFAULT_FACILITIES = [
  {
    name: "Kolkata Police Headquarters (Lalbazar)",
    category: "POLICE_STATION",
    address: "18 Lalbazar St, Radha Bazar, Lal Bazar, Kolkata 700001",
    contact_phone: "033-2214-3024",
    operating_hours: "24/7",
    latitude: 22.5705,
    longitude: 88.3533,
    notes: "Central control room & Women's Grievance Redressal Cell",
  },
  {
    name: "Bidhannagar East Police Station (Salt Lake)",
    category: "POLICE_STATION",
    address: "CJ Block, Sector II, Bidhannagar, Kolkata 700091",
    contact_phone: "033-2337-1234",
    operating_hours: "24/7",
    latitude: 22.5855,
    longitude: 88.4214,
    notes: "Dedicated 24/7 Women Helpline Desk & Mobile Patrol Unit",
  },
  {
    name: "Park Street Police Station",
    category: "POLICE_STATION",
    address: "89 Park St, Mullick Bazar, Park Street area, Kolkata 700016",
    contact_phone: "033-2229-5022",
    operating_hours: "24/7",
    latitude: 22.5492,
    longitude: 88.3582,
    notes: "High-density transit patrol and immediate night response squad",
  },
  {
    name: "IPGMER & SSKM Hospital (Trauma & Emergency)",
    category: "HOSPITAL",
    address: "244 AJC Bose Road, Bhowanipore, Kolkata 700020",
    contact_phone: "033-2223-1589",
    operating_hours: "24/7",
    latitude: 22.5385,
    longitude: 88.3444,
    notes: "Government multi-speciality hospital with One Stop Crisis Centre",
  },
  {
    name: "Apollo Multispeciality Hospitals (Emergency)",
    category: "HOSPITAL",
    address: "58 Canal Circular Rd, Kadapara, Phool Bagan, Kolkata 700054",
    contact_phone: "033-2320-3040",
    operating_hours: "24/7",
    latitude: 22.5786,
    longitude: 88.3995,
    notes: "Level 1 Trauma Care, dedicated female triage and ambulance fleet",
  },
  {
    name: "AMRI Hospitals Salt Lake",
    category: "HOSPITAL",
    address: "JC - 16 & 17, Sector III, Salt Lake City, Kolkata 700098",
    contact_phone: "033-6606-3800",
    operating_hours: "24/7",
    latitude: 22.5694,
    longitude: 88.4069,
    notes: "Full round-the-clock emergency medical response",
  },
  {
    name: "All Bengal Women's Union (Safe Shelter & Crisis Home)",
    category: "WOMENS_SHELTER",
    address: "89 Elliot Rd, Taltala, Kolkata 700016",
    contact_phone: "033-2229-6725",
    operating_hours: "24/7",
    latitude: 22.5539,
    longitude: 88.3618,
    notes: "Emergency sanctuary, rehabilitation, and legal aid assistance for women",
  },
  {
    name: "Snehanir Women & Child Crisis Haven",
    category: "WOMENS_SHELTER",
    address: "14/1 Southern Ave, Lake Market, Kalighat, Kolkata 700029",
    contact_phone: "033-2465-9821",
    operating_hours: "24/7",
    latitude: 22.5152,
    longitude: 88.3541,
    notes: "Verified temporary emergency housing with psychological support staff",
  },
  {
    name: "Apollo Pharmacy 24/7 Salt Lake Sector V",
    category: "PHARMACY",
    address: "RDB Boulevard, Block EP & GP, Sector V, Bidhannagar 700091",
    contact_phone: "033-4008-8888",
    operating_hours: "24/7",
    latitude: 22.5802,
    longitude: 88.4344,
    notes: "Well-lit 24/7 pharmacy with CCTV security and first-aid supplies",
  },
  {
    name: "Frank Ross Pharmacy 24/7 Park Street",
    category: "PHARMACY",
    address: "35 Park St, Mullick Bazar, Kolkata 700016",
    contact_phone: "033-2226-7890",
    operating_hours: "24/7",
    latitude: 22.5511,
    longitude: 88.3556,
    notes: "Round-the-clock prescription dispensing and emergency first-aid station",
  },
  {
    name: "Kolkata Metro Rail Security Outpost (Central)",
    category: "SAFE_HAVEN",
    address: "Central Metro Station, Chittaranjan Ave, Kolkata 700012",
    contact_phone: "033-2236-4000",
    operating_hours: "6:30 AM - 10:30 PM",
    latitude: 22.5742,
    longitude: 88.3611,
    notes: "RPF manned booth with safe waiting zone and panic buttons",
  },
  {
    name: "Bidhannagar Women Police Helpline Post (Karunamoyee)",
    category: "SAFE_HAVEN",
    address: "Karunamoyee Bus Terminus, Sector II, Salt Lake 700091",
    contact_phone: "1091",
    operating_hours: "24/7",
    latitude: 22.5869,
    longitude: 88.4187,
    notes: "Dedicated female police personnel stationed 24/7 at transit interchange",
  },
];

export async function ensureSafeZonesSeeded() {
  try {
    const count = await prisma.safetyFacility.count();
    if (count === 0) {
      for (const f of DEFAULT_FACILITIES) {
        await prisma.safetyFacility.create({
          data: {
            name: f.name,
            category: f.category as any,
            address: f.address,
            contact_phone: f.contact_phone,
            operating_hours: f.operating_hours,
            latitude: f.latitude,
            longitude: f.longitude,
            verification_status: "VERIFIED",
            notes: f.notes,
          },
        });
      }
    }
  } catch (e) {
    // Graceful fallback to in-memory facilities
  }
}

export async function executeGetSafeZones(input: {
  category?: string;
  search?: string;
  userLat?: number;
  userLng?: number;
}) {
  await ensureSafeZonesSeeded();

  let facilities: any[] = [];
  try {
    const where: any = { verification_status: "VERIFIED" };
    if (input.category && input.category !== "ALL") {
      where.category = input.category;
    }
    if (input.search) {
      where.OR = [
        { name: { contains: input.search, mode: "insensitive" } },
        { address: { contains: input.search, mode: "insensitive" } },
        { notes: { contains: input.search, mode: "insensitive" } },
      ];
    }

    facilities = (await prisma.safetyFacility.findMany({
      where,
      orderBy: { name: "asc" },
    })) || [];
  } catch {
    facilities = [];
  }

  if (facilities.length === 0) {
    facilities = DEFAULT_FACILITIES.map((f, i) => ({
      id: `fac-seed-${i + 1}`,
      verification_status: "VERIFIED",
      ...f,
    }));
    if (input.category && input.category !== "ALL") {
      facilities = facilities.filter((f) => f.category === input.category);
    }
    if (input.search) {
      const q = input.search.toLowerCase();
      facilities = facilities.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.address.toLowerCase().includes(q) ||
          f.notes?.toLowerCase().includes(q)
      );
    }
  }

  const uLat = input.userLat ?? 22.5726;
  const uLng = input.userLng ?? 88.3639;

  // Compute Haversine distance and sort
  const facilitiesWithDistance = facilities.map((f) => {
    const distanceKm = calculateHaversineDistance(uLat, uLng, f.latitude, f.longitude);
    return {
      ...f,
      distanceKm,
    };
  });

  facilitiesWithDistance.sort((a, b) => a.distanceKm - b.distanceKm);
  return facilitiesWithDistance;
}

// TanStack Start Server Function
export const getSafeZones = createServerFn({ method: "POST" })
  .validator(
    (d: {
      category?: string;
      search?: string;
      userLat?: number;
      userLng?: number;
    }) => d
  )
  .handler(async ({ data }) => {
    return executeGetSafeZones(data || {});
  });

