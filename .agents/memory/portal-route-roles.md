---
name: Portal route roles
description: The clinic uses separate entry URLs for patient, doctor, secretary, and admin portals.
---

The DenTrust portal route convention is:

- `/` — patient portal
- `/doc` — doctor portal
- `/sec` — secretary portal
- `/admin` — admin portal

**Why:** The user explicitly chose separate links instead of a shared role selector so each clinic role has a clear entry point.

**How to apply:** Keep role-specific login and navigation scoped to its route, and reject cross-role access rather than relying only on hidden UI.