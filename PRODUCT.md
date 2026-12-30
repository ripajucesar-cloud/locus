# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Three brokers at Norman Bobrow & Co. in New York: César Ripa, Jacob Wolkenfeld and Benjamin Schanzer. They represent tenants, and use Locus while matching a client's requirement to available space. Their clients are the second audience: they open a presentation from a link, with no login, on a computer or a phone.

## Product Purpose
Locus holds the brokers' own inventory of available commercial space (a CRM, CoStar and VTS in one app). It finds what fits a requirement, shows it on a map, and turns a selection into a client presentation in a couple of minutes. A client should be impressed when the list arrives.

## Positioning
The inventory comes from the brokers' own VTS decks, CoStar lists and email replies, so it holds asks and broker answers that a public listings site does not.

## Operating Context
- New CoStar lists and VTS decks are added daily; removed spaces are marked.
- A scheduled task reads broker replies in Gmail and updates the inventory.
- Presentations are compared by clients with a VTS link.
- Coverage: mainly Manhattan, Brooklyn, the Bronx and Queens, plus North Jersey.

## Capabilities and Constraints
- Search in plain language, filter, draw an area, save spaces, build a presentation, share it at locus-brokerage.com/p/<code>, save it as a PDF, draft an email for a space.
- NEVER put the price or the RSF in a presentation's bullet points. Those figures have their own place.
- Leave sales out of the inventory intake.
- Broker names, replies and notes are for the team only and never appear on a client page.
- Only `public/` is served. Inventory data never goes in it.
- Listing photos are small copies from VTS decks (720 px wide at most), so layouts keep them near that size.
- The map must show real streets, parks and buildings, in 3D.

## Brand Commitments
- Name: Locus. Mark: a map pin with a Roman arch (`prototype/app/logo.svg`).
- Navy and white.
- A client's logo and name appear at the top of their presentation.
- Presentations are shared from locus-brokerage.com, not a Claude link.

## Evidence on Hand
Inventory in Supabase; floor plans marked in `prototype/app/plans.js`. No testimonials, client counts or results exist: do not invent any.

## Product Principles
1. Simple enough: do not overdo it.
2. Photos and figures come first.
3. It must not look AI-made.
4. A list should be ready to send in a couple of minutes.

## Accessibility & Inclusion
No standard set yet.
