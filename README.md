# Locus

Space inventory, map and client presentations for three commercial real estate brokers in New York.

- `prototype/app` – the working Locus page as it runs in Claude today (search, map, presentation builder).
- `prototype/presentation` – the page a client sees when a presentation link is opened.
- `supabase/migrations` – the database design as applied to the Supabase project; `db/*.csv` – the inventory export to load into it.
- `data/` – the inventory and map data the prototype reads. Photo sheets (about 120 MB) are not in the repository.
- `pipeline/` – the scripts that build the inventory from VTS decks and broker emails.
- `AGENTS.md`, `package.json` – the Astryx design system setup for the hosted React build.

Design: Astryx Neutral tokens (`tokens.css`), checked with Hallmark. Bullet points never show a price or a square footage.

This repository holds private business data. Keep it private.
