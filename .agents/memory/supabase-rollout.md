---
name: Supabase rollout
description: Decision for moving DenTrust from demo data to persistent clinic data.
---

The DenTrust portal should stay on clearly labeled local demo data until the user authorizes the Supabase integration. After authorization, move persistence and sensitive clinic records to Supabase rather than asking the user to paste credentials into chat.

**Why:** The user explicitly requested Supabase, but dismissed the secure connection prompt; implementing real medical-data persistence without an authorized connection would either require unsafe credential handling or create a misleading partial backend.

**How to apply:** When the user is ready for real data, propose the Supabase integration again, then implement the schema, API, authentication, and role-based access on top of the authorized connection.