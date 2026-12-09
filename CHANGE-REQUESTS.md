# Change requests (running log)

## 1. Trip detail screen: reuse the Home trip/event card as the top card
- Status: implemented on branch (trip detail only). Kept: edit pencil, docs count, same days-to-go/Ongoing rules, screen background.
- Replace the current hero card on the trip detail screen
  (`app/src/screens/trips/TripDetailScreen.tsx` -> `components/common/DetailHeroCard.tsx`)
  with a card like the Home screen trip/event cards (`components/common/Cards.tsx` -> `UnifiedCard`).
- Mockup (user supplied): white rounded card on gradient background.
  - Left: square rounded destination photo.
  - Title in teal (e.g. "Hampi Oct 2026"), location row with pin icon, date-range row with calendar icon.
  - Top-right: round "⋮" menu button; below it "20 DAYS TO GO" (number in teal, label in grey caps).
  - Divider, then a stats row: members count + stacked avatars | photo count | total expenses (₹24,350).
  - Below the card: quick-action grid (Activity, Docs, Members, Media, Expenses, Polls, Notes),
    then collapsible "Upcoming Activities" / "Completed Activities".
- Open questions: see chat.
