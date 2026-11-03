# Mobile Offline Architecture

This document outlines the design and operational resilience mechanisms that maintain emergency functions when mobile devices lose internet access.

---

## Offline Topology

```text
                     Internet State Monitor
                               │
            +------------------+------------------+
            │                                     │
   [Online Available]                      [Offline / No Data]
            │                                     │
     Cloud Sync RPCs                       Local On-Device Cache
  (PostgreSQL / Prisma)                     (Encrypted Room DB)
                                                  │
                                                  ▼
                                       Emergency SMS Fallback
                                      (Android SmsManager API)
```

---

## Key Offline Subsystems

### 1. Pre-Cached Safety Data

- **Offline Safe Zones**: Stores coordinates and phone numbers for top 50 regional emergency shelters and police posts in local SQLite storage.
- **Trusted Contacts Store**: Critical contact phone numbers are cached in `EncryptedSharedPreferences` to ensure emergency dialers work without network queries.

### 2. SMS Emergency Fallback

When data is lost during an SOS trigger, the mobile client falls back to cellular SMS transmission:

```text
SMS Payload Format:
"SHEIELD SOS: [User Full Name] needs immediate assistance.
GPS: [Lat, Long]
Time: [ISO Timestamp]"
```

### 3. Local Incident Evidence Buffering

If a user files an incident report while offline, the payload and media are stored locally in Room DB with status `PENDING_SYNC`. A background `WorkManager` worker automatically uploads buffered reports when connectivity returns.

---

## Cross References

- [Android Application Guide](android.md)
- [Android Permissions](permissions.md)
- [Offline Emergency Feature](../features/offline-emergency.md)
