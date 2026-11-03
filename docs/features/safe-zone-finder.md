# Safe Zone Finder

## Purpose

Safe Zone Finder helps users locate verified, accessible safe havens during moments of distress or uncertainty, providing rapid navigation to security infrastructure.

## User Problem

When being followed, feeling unsafe, or encountering transit breakdowns, individuals need immediate directions to staffed, well-lit, and verified locations (e.g., police stations, 24-hour hospitals, active pharmacies, or women's shelters).

## User Flow

```text
User opens Safe Zone Finder
             │
             ▼
Retrieve Current GPS Location
             │
             ▼
Query Nearest Categorized Safe Havens within 5 km Radius
             │
             ▼
Display Interactive Map / Distance-Sorted List:
  - Police Station (e.g., 0.6 km away, 24/7 Staffed)
  - Emergency Hospital (e.g., 1.2 km away)
  - 24/7 Verified Pharmacy (e.g., 0.4 km away)
             │
             ▼
User selects Location ──► Initiate Direct One-Touch Navigation
```

## Current Implementation

- **Status**: Prototype / Demonstration.
- **Location**: `src/routes/mobile.tsx` and `mobile-android/app/src/main/java/com/sheield/ai/ui/screens/Screens.kt`.
- **Functionality**: Displays categorized safe zone cards with distance metrics, operating hours, and simulated navigation paths.

## Architecture

```text
User Coordinates (Latitude, Longitude)
                 │
                 ▼
Spatial Distance Query (Haversine / PostGIS ST_DWithin)
                 │
                 ▼
Safe Zone Repository (Filtered by Verification Status)
                 │
                 ▼
Ranked Output Sorted by Proximity and Operating Hours
```

## Data Used

- User GPS coordinates.
- Safe zone records: Name, Category, Street Address, Operational Hours, Contact Phone, Latitude, Longitude, Verification Status.

## Security Considerations

- Prevent scraping or misuse of confidential shelter locations (e.g., domestic violence shelters require strict verification before revealing exact addresses).

## Limitations

- Live directory queries require integration with Google Places or OpenStreetMap Overpass APIs.

## Production Implementation

- Integration with OpenStreetMap (OSM) / Google Places API with specialized query filters for `amenity=police`, `amenity=hospital`, `amenity=pharmacy`.
- Partnership verification with local commercial partners (e.g., 24-hour convenience chains designated as safe spaces).

## Future Enhancements

- Direct in-app emergency calling to the front desk of the selected safe haven.
- Community feedback ratings on lighting and staff readiness at safe locations.

---

## Cross References

- [AI Safe Route Planner](ai-safe-route.md)
- [Community Safety Network](community-safety.md)
