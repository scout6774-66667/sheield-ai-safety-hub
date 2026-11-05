# Users & Profile API Reference

This document details user profile management server functions in `src/lib/profile.server.ts`.

---

## 1. `updatePersonalDetails`

- **Method**: `POST` | **Auth**: Required
- **Input**: `{ full_name, username?, email, phone, dob?, gender? }`
- **Database Effect**: Updates core fields in `User` table with uniqueness checks.

## 2. `updateAddressDetails`

- **Method**: `POST` | **Auth**: Required
- **Input**: `{ address_location?, address_city?, address_state?, address_country?, address_pincode? }`
- **Database Effect**: Updates address columns in `User`.

## 3. `updateEmergencyContacts`

- **Method**: `POST` | **Auth**: Required
- **Input**:
  ```typescript
  {
    emergency_contacts: Array<{
      id: string;
      name: string;
      relationship: string;
      phone: string;
      avatar?: string;
    }>;
  }
  ```
- **Validation**: Requires 1 to 5 contact objects.
- **Database Effect**: Updates `User.emergency_contacts` JSON array and synchronizes primary contact fields.

## 4. `updateMedicalInfo`

- **Method**: `POST` | **Auth**: Required
- **Input**: `{ medical_blood_group?, medical_allergies?, medical_conditions?, medical_notes? }`
- **Database Effect**: Updates medical health attributes in `User`.

## 5. `deleteUserAccount`

- **Method**: `POST` | **Auth**: Required
- **Database Effect**: Cascading deletion of `User` and all associated data; terminates session.

---

## Cross References

- [API Overview](overview.md)
- [Database Users Reference](../database/users.md)
- [Profile Server Functions](../backend/server-functions.md)
