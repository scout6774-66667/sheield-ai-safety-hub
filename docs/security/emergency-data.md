# Emergency Data Protection

This document outlines safeguards protecting emergency contacts, medical records, and SOS dispatch payloads.

---

## Sensitive Emergency Fields

The `User` entity contains critical emergency data that requires specialized isolation:

- `emergency_contacts`: JSON array of trusted contacts (Names, Phone Numbers, Relationships).
- `medical_blood_group`, `medical_allergies`, `medical_conditions`, `medical_notes`: Critical health records for first responders.

---

## Access Control Rules

1. **Owner Exclusivity**: Under normal operation, medical and contact data can only be read or edited by the authenticated user owning the record.
2. **Emergency Escalation**: When an SOS event is active, emergency contact numbers are retrieved solely by the dispatch worker to transmit the emergency broadcast.
3. **Transmission Encryption**: All emergency payloads transmitted to SMS gateways or emergency services are encrypted using TLS 1.3 in transit.

---

## Cross References

- [Silent SOS Feature](../features/silent-sos.md)
- [Data Privacy Guide](data-privacy.md)
- [Prisma Schema Reference](../backend/prisma-schema.md)
