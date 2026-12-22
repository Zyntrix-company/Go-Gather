# GatherrGo content plan (phase 4: WS-6, WS-7, WS-8)

**22 Dec 2026.** Implements phase 4 of `15-seo-improvement-spec.md`. Written before the pages.

Rules that apply to every page: trips first (A-004), global audience, brand spelled "GatherrGo", answer-first sections, no claim without a row in section 5, no competitor fact without a row in section 6. `npm run check:content` in `frontend/` checks the titles, descriptions, file paths and word counts below against the build.

## 1. How the pages link (hub and spoke)

- **Hub:** Home (`/`). It links to the six feature pages from "Organize your way", to the three planning pages from "More Than Trips", and to help and the two comparisons from the FAQ section.
- **Footer (every page):** Features, Plan a trip and Compare lists, plus Help. The header is unchanged: at 390px it is a menu button, and five links plus "Get Started" already fill it on small desktops.
- **Spokes:** every page links back to Home (breadcrumb and logo) and to 3–4 related pages (tables below).
- There are no `/features`, `/plan` or `/compare` index pages. They would be thin link lists, which D5 rules out. Add them if a group grows past about eight pages.

## 2. Search intent (web searches on 22 Dec 2026)

| Query | What ranks now | Intent | What we publish |
|---|---|---|---|
| split travel expenses app group trip | App Store and Google Play listings ([TripMath](https://play.google.com/store/apps/details?id=app.tripmath), [TripSplit](https://apps.apple.com/us/app/id6745514555)) | Choose an app | Feature page: how splitting works, worked example, limits |
| shared trip itinerary app for groups | Store listings ([TripLinq](https://apps.apple.com/us/app/triplinq-group-trip-planner/id6751021075), [Pilot](https://play.google.com/store/apps/details?id=com.pilotplans)) | Choose an app | Feature page |
| travel document organizer, group | Store listings ([Voiaje](https://apps.apple.com/us/app/voiaje/id1592842270), [Travel Docs](https://apps.apple.com/us/app/id547532604)) | Choose an app. Most are for one traveler | Feature page that stresses "for the group" |
| group trip photo sharing app | Store listings and how-tos ([Tripcast](https://apps.apple.com/us/app/id901563135), [WeTransfer](https://wetransfer.com/resources/albums/how-to-share-photos-from-a-trip)) | Choose an app or method | Feature page that is honest about no bulk download |
| group trip poll app | [Kayak](https://www.kayak.com/news/mvplanner), student projects | Find a tool to decide together | Feature page plus how to write a good poll |
| AI trip planner for groups | Roundups ([ClickUp](https://clickup.com/blog/ai-travel-planners/), [Jotform](https://www.jotform.com/ai/best-ai-trip-planner/)) and [TNW](https://thenextweb.com/news/ai-group-travel-planning-anywayr) | Compare tools | Feature page: what Swee can and can't do |
| how to plan a bachelorette trip checklist | Checklists ([The Knot](https://www.theknot.com/content/bachelorette-parties-planning-checklist), [Zola](https://www.zola.com/expert-advice/the-ultimate-bachelorette-party-checklist), [WeddingWire](https://www.weddingwire.com/wedding-ideas/how-to-plan-a-destination-bachelorette-party)) | How-to | Timeline and steps first, app second |
| how to plan a family reunion trip | [AAA](https://mwg.aaa.com/via/travel-tips/plan-family-reunion), [AARP](https://www.aarp.org/travel/vacation-ideas/family/family-reunion-planning-tips/), [Kiplinger](https://www.kiplinger.com/personal-finance/travel/how-to-plan-a-successful-family-reunion) | How-to | Steps by household, trip or event |
| how to plan a road trip with friends | [AAA](https://mwg.aaa.com/via/road-trips/how-plan-road-trip-friends), [RVshare](https://rvshare.com/blog/road-trip-with-friends-tips/) | How-to | Steps, cost splitting, driver plan |
| splitwise alternative for group trips | [AlternativeTo](https://alternativeto.net/software/splitwise/), [Android Authority](https://www.androidauthority.com/excel-sheets-vs-splitwise-3493094), store listings | Compare | Fair comparison page |
| wanderlog alternative for groups | [ClickUp](https://clickup.com/blog/wanderlog-alternatives/), [AlternativeTo](https://alternativeto.net/software/travelchime/), [Newsweek](https://newsweek.com/best-travel-planning-apps-compared-12749005) | Compare | Fair comparison page |
| how to plan a group trip step by step | [Kayak](https://www.kayak.com/news/how-to-plan-a-group-trip/), [Booking.com](https://www.booking.com/articles/how-to-plan-a-group-trip.html), [SmarterTravel](https://www.smartertravel.com/ultimate-guide-planning-group-trip/) | How-to | Guide 1 |

Not checked: search volumes. They need a paid tool or Search Console data.

## 3. Pages

### 3a. New pages

| URL | Primary keyword | Secondary keywords | Intent | Title | Description | Links to | Linked from |
|---|---|---|---|---|---|---|---|
| `/features/split-expenses` | split travel expenses app | split costs with friends; group expense tracker; who owes who on a trip | Choose an app | Split Travel Expenses App – GatherrGo | Split travel expenses with your group: share costs equally, by amount or by percent, keep each currency separate and see who owes whom. | shared-itinerary, compare/splitwise, plan/friends-road-trip, help | Home, footer, compare/splitwise, all plan pages, polls |
| `/features/shared-itinerary` | shared trip itinerary | group itinerary app; collaborative trip planner; day-by-day trip plan | Choose an app | Shared Trip Itinerary App – GatherrGo | Build a shared trip itinerary everyone can edit. Add activities with dates, times, places, photos and costs, and the whole group sees every change. | polls, trip-documents, swee-ai-assistant, compare/wanderlog | Home, footer, split-expenses, polls, swee, road trip, both compare pages |
| `/features/trip-documents` | trip document organizer | travel document app; store trip tickets; share booking confirmations | Choose an app | Trip Document Organizer – GatherrGo | Keep tickets, bookings and PDFs with the trip they belong to. Upload files or import them from Gmail, Outlook and Google Drive for the group. | shared-itinerary, group-photos, plan/family-reunion, help | Home, footer, shared-itinerary, group-photos, reunion, road trip |
| `/features/group-photos` | group trip photo sharing | shared trip album; collect photos from a trip | Choose an app | Group Trip Photo Sharing – GatherrGo | Collect everyone's trip photos and videos in one place, sorted by trip and activity, then look back on them in your gallery after you get home. | trip-documents, shared-itinerary, plan/bachelor-bachelorette-trip, help | Home, footer, trip-documents, bachelor |
| `/features/polls` | group trip poll app | vote on trip destination; group decision app; trip date poll | Find a tool | Group Trip Poll App – GatherrGo | Settle dates, places and dinner with a group trip poll. Ask a question, add up to 10 options and watch the votes come in, inside your trip. | shared-itinerary, split-expenses, plan/bachelor-bachelorette-trip, help | Home, footer, shared-itinerary, swee, bachelor, reunion, compare/wanderlog |
| `/features/swee-ai-assistant` | AI group trip planner | AI itinerary for a group; AI trip assistant app | Compare tools | AI Group Trip Planner – GatherrGo | Meet Swee, the AI assistant in GatherrGo. Describe your group trip and Swee drafts a day-by-day itinerary that you check before it's saved. | shared-itinerary, polls, compare/wanderlog, help | Home, footer, shared-itinerary, reunion, compare/wanderlog |
| `/plan/bachelor-bachelorette-trip` | bachelorette trip planner | bachelor trip planning checklist; hen and stag trip; split bachelorette costs | How-to | Bachelor and Bachelorette Trip Planner – GatherrGo | Plan a bachelor or bachelorette trip step by step: agree the budget, vote on dates, book the stay, split the costs and keep the photos together. | polls, split-expenses, group-photos, plan/friends-road-trip | Home, footer, polls, group-photos |
| `/plan/family-reunion` | family reunion trip planner | how to plan a family reunion; multi-generation trip | How-to | Family Reunion Trip Planner – GatherrGo | Plan a family reunion trip across households: choose dates by poll, share one itinerary, keep bookings together and split the costs fairly. | trip-documents, polls, split-expenses, swee-ai-assistant | Home, footer, trip-documents |
| `/plan/friends-road-trip` | road trip with friends | road trip planner for friends; split gas costs; road trip checklist | How-to | Road Trip With Friends Planner – GatherrGo | Plan a road trip with friends: pick the stops together, share the driving, split fuel and stays, and keep every booking in one shared trip. | split-expenses, shared-itinerary, trip-documents, compare/splitwise | Home, footer, split-expenses, bachelor, compare/splitwise |
| `/compare/splitwise` | splitwise alternative for group trips | GatherrGo vs Splitwise; expense app for trips | Compare | Splitwise Alternative for Group Trips – GatherrGo | GatherrGo vs Splitwise for group trips: a sourced feature table, what each app does better, and when Splitwise is the one you should pick. | split-expenses, shared-itinerary, plan/friends-road-trip, compare/wanderlog | Home, footer, split-expenses, road trip, compare/wanderlog |
| `/compare/wanderlog` | wanderlog alternative for groups | GatherrGo vs Wanderlog; group itinerary app | Compare | Wanderlog Alternative for Groups – GatherrGo | GatherrGo vs Wanderlog for group trips: a sourced feature table, what each app does better, and when Wanderlog is the one you should pick. | shared-itinerary, polls, swee-ai-assistant, compare/splitwise | Home, footer, shared-itinerary, swee, compare/splitwise |
| `/help` | GatherrGo help | how to use GatherrGo; invite friends to a trip; settle up | How-to | Help and How-To Answers – GatherrGo | Step-by-step help for GatherrGo: create a trip, invite people, split and settle expenses, import documents, run polls, use Swee and more. | all six feature pages, contact | Home, footer, feature pages |
| `/authors/ankan-nandi` | Ankan Nandi | GatherrGo founder | Navigational | Ankan Nandi, Founder – GatherrGo | Ankan Nandi is the Founder of GatherrGo, the group travel app for planning trips together. Read a short bio and see the articles by this author. | about, blogs | About, blog posts by this author |
| `/authors/akash-yadav` | Akash Yadav | GatherrGo head of technology | Navigational | Akash Yadav, Head of Technology – GatherrGo | Akash Yadav is Head of Technology at GatherrGo, the group travel app for planning trips together. Read a short bio and see the articles by this author. | about, blogs | About, blog posts by this author |

### 3b. Existing pages (rewritten titles and descriptions)

| URL | Primary keyword | Secondary keywords | Intent | Title | Description |
|---|---|---|---|---|---|
| `/` | group trip planner app | group travel app; plan a trip with friends | Choose an app | Group Trip Planner App – GatherrGo | GatherrGo is a group trip planner app with a shared itinerary, split expenses, trip documents, polls and photos, so your group plans in one space. |
| `/about` | about GatherrGo | GatherrGo team; GatherrGo founder | Navigational | About Us and Our Team – GatherrGo | GatherrGo is a group travel app built by a small team. Read why we started it, what we value, and who Ankan Nandi and Akash Yadav are. |
| `/careers` | GatherrGo careers | remote travel startup jobs | Navigational | Careers and Remote Roles – GatherrGo | See the open remote roles at GatherrGo in marketing and design, and how to apply to join the small team behind our group travel app. |
| `/blogs` | group travel tips | group trip guides; travel with friends | Learn | Group Travel Tips and Guides – GatherrGo | Guides from the GatherrGo team on planning group trips: choosing a destination, agreeing on a budget, splitting costs and keeping plans together. |
| `/contact` | contact GatherrGo | GatherrGo support | Navigational | Contact Us – GatherrGo | Contact the GatherrGo team with a question, a problem or feedback. Use the form or write to Hello@GatherrGo.com and we will reply by email. |
| `/privacy` | GatherrGo privacy policy | – | Navigational | Privacy Policy – GatherrGo | Read the GatherrGo Privacy Policy: which personal data we collect in the app and on this website, why we use it, and the choices you have about it. |
| `/terms` | GatherrGo terms | – | Navigational | Terms and Conditions – GatherrGo | Read the GatherrGo Terms and Conditions: the rules for using our group travel app and website, your responsibilities, and how to contact us. |
| `/data-deletion` (noindex) | – | – | – | Data Deletion Instructions – GatherrGo | How to delete your GatherrGo account and personal data: do it in the app settings or send us a request, what is removed, and how long it takes. |
| `/careers/social-media-manager` (noindex) | – | – | – | Social Media Manager Role – GatherrGo | Apply for the remote Social Media Manager contract at GatherrGo: what you would do for our group travel app, what we look for, and how to apply. |
| `/careers/design-intern` (noindex) | – | – | – | Design Internship – GatherrGo | Apply for the remote Design Internship at GatherrGo: the UI and UX work you would do on our group travel app, what we look for, and how to apply. |

Blog posts take their title and description from the post. The site shortens a title that would pass 60 characters and builds a 120–160 character description when the excerpt is outside that range (`frontend/src/app/lib/postMeta.ts`).

## 4. Blog guides (drafts in `content/blog/`, decision D5)

| New URL | Primary keyword | Secondary keywords | Title in search | Replaces | Links to |
|---|---|---|---|---|---|
| `/blogs/how-to-plan-a-group-trip` | how to plan a group trip | group trip planning checklist; group travel apps | How to Plan a Group Trip, Step by Step – GatherrGo | `how-to-plan-group-trip-without-chaos`, `top-apps-group-travel-planning` | features/polls, features/shared-itinerary |
| `/blogs/group-trip-budget` | group trip budget | how to split trip costs; trip cost per person; Goa trip budget | Group Trip Budget: Plan and Split Costs – GatherrGo | `goa-trip-cost-budget-breakdown` | features/split-expenses |
| `/blogs/group-trip-ideas` | group trip ideas | trips with friends; Andaman, Thailand and USA group trips | Group Trip Ideas: 3 Routes for Friends – GatherrGo | `scuba-diving-andaman-guide`, `thailand-nightlife-guide`, `top-6-cities-usa-first-time-travelers` | features/shared-itinerary, features/trip-documents |

Old prices, bar and club names, "free itinerary" offers and dive-visibility numbers from the six posts were **dropped**: none has a source.

## 5. Claim check

Every product claim on the site and in the drafts. Paths are from the repository root. "Off" flags are the defaults in `backend/src/config/index.js`.

| # | Claim | Proof |
|---|---|---|
| 1 | Expenses have a description, amount, currency, category and payer | `app/src/screens/trips/TripDetailScreen.tsx` |
| 2 | Split equally, by amount or by percent, among the people you choose | `backend/src/modules/shared/expenses/expenses.service.js` |
| 3 | One payer per expense | `backend/src/modules/shared/expenses/expenses.service.js` |
| 4 | Each currency is balanced and settled separately; nothing is converted | `backend/src/modules/shared/expenses/expenses.service.js` |
| 5 | Balances are simplified into fewer payments, per currency | `backend/src/utils/debtSimplifier.util.js` |
| 6 | Currency picker with the full ISO currency list | `app/src/utils/currency.ts` |
| 7 | Expense, Total and Balance tabs; "You'll pay" / "You'll receive" | `app/src/components/common/ExpenseBalanceSummary.tsx` |
| 8 | Record full or partial settlements; the app moves no money | `app/src/components/common/SettlementsByMember.tsx` |
| 9 | An expense can be linked to an activity | `app/src/screens/trips/TripDetailScreen.tsx` |
| 10 | Activities have a title, date, time, optional location, description and photos | `backend/src/modules/trips/submodules/activities/activities.service.js` |
| 11 | Every trip member can add, edit and delete activities and expenses | `backend/src/modules/trips/trips.routes.js` |
| 12 | Only the trip admin can edit or delete the trip and remove members | `backend/src/modules/trips/trips.routes.js` |
| 13 | Members get a notification about trip updates | `backend/src/modules/trips/submodules/activities/activities.service.js` |
| 14 | Trip reminders one week, three days and one day before, and on the day (switched on when creating the trip) | `backend/src/utils/reminders.cron.js` |
| 15 | Trip form: name, dates, locations, documents, documents from email, reminders, members, banner | `app/src/screens/trips/TripsScreen.tsx` |
| 16 | Several locations per trip | `backend/src/config/appLimits.js` |
| 17 | Documents: upload, camera, Google Drive, Gmail and Outlook | `app/src/components/common/UploadOptionsRow.tsx` |
| 18 | Email import finds PDF, JPEG and PNG attachments from the last 30 days; you choose which to add | `backend/src/modules/emailDocs/emailDocs.service.js` |
| 19 | Accepted document types: PDF, Word, Excel, PowerPoint, text, CSV, JPEG, PNG | `backend/src/config/uploadLimits.js` |
| 20 | Only the uploader or the trip admin can rename or delete a document | `backend/src/modules/shared/docs/docs.service.js` |
| 21 | Personal documents area, separate from trips | `app/src/screens/main/PersonalDocumentsScreen.tsx` |
| 22 | Trip and event media: photos and videos, from the camera, phone or Google Drive | `backend/src/modules/shared/photos/photos.service.js` |
| 23 | Photos on a single activity | `backend/src/modules/trips/submodules/activities/activities.service.js` |
| 24 | Gallery of past trips and events, custom albums | `app/src/screens/home/GalleryTab.tsx` |
| 25 | Only accepted friends can open your gallery | `backend/src/modules/users/galleryOverlay.service.js` |
| 26 | Friends can like and comment on gallery items | `backend/src/modules/users/routes.js` |
| 27 | Polls: 2–10 options, one vote each, vote can be changed or removed, counts and percentages without names, complete and reopen | `backend/src/modules/shared/polls/polls.service.js` |
| 28 | Notes with categories (general, idea, important, to-do) and favorites | `backend/src/modules/shared/notes/notes.service.js` |
| 29 | Invite friends in the app, or new people by SMS, email or WhatsApp link | `app/src/components/common/InviteViaChannels.tsx` |
| 30 | People with an account accept an invite in Requests | `app/src/screens/main/NotificationsScreen.tsx` |
| 31 | The invite page shows the inviter, name, dates, location and member count, with no login; joining needs the app and an account | `frontend/src/app/pages/Invite.tsx` |
| 32 | Events: type, one date and time, location, documents, photos, expenses, polls, notes, members, reminders | `backend/src/modules/events/events.routes.js` |
| 33 | Events have no itinerary | `backend/src/modules/events/events.routes.js` |
| 34 | Event types include Wedding, Birthday, Party, Family, Festival and Sports | `app/src/screens/events/EventsScreen.tsx` |
| 35 | Swee answers trip questions, drafts trips, events, itineraries and notes, and saves only after you confirm | `backend/src/modules/ai/swee.config.js` |
| 36 | Swee can't book, give exact prices, invite people, or edit, move or delete existing activities | `backend/src/modules/ai/swee.config.js` |
| 37 | Swee plans three activities a day (morning, afternoon, evening) for days without a plan | `backend/src/modules/ai/swee.config.js` |
| 38 | Swee's trip form asks for adults, kids, seniors, group type, budget and travel focus | `app/src/components/chat/SweePlanForm.tsx` |
| 39 | Swee reads an attached PDF, photo or text file; you can dictate a message | `app/src/screens/main/ChatDetailScreen.tsx` |
| 40 | Swee replies in the language you write in | `backend/src/modules/ai/swee.config.js` |
| 41 | Swee has usage limits | `backend/src/modules/ai/ai.rateLimit.js` |
| 42 | Free to use today; the app is in English; no export of photos, documents or expenses | `app/src/content/faqs.ts` |
| 43 | Notification settings, email digest and quiet hours | `app/src/screens/main/NotificationSettingsScreen.tsx` |
| 44 | Delete your account in Settings; shared items stay for others as "Deleted user" | `app/src/screens/main/DeleteAccountScreen.tsx` |
| 45 | Archive a trip | `app/src/screens/trips/TripDetailScreen.tsx` |
| 46 | iPhone and Android apps | `app/package.json` |
| 47 | Sign in with Google | `app/src/screens/auth/LoginScreen.tsx` |

### Claims removed, corrected or not made

| Claim | Where it was | What we did | Why |
|---|---|---|---|
| "Add Swee to your group chat to suggest spots and settle debates" | Home | Replaced | There is no group chat. Swee is a one-to-one assistant (`backend/src/modules/ai/swee.config.js`). |
| "Swee learns your preferences" | Home | Replaced | `PROFILE_TRAVEL_PREFS` is off by default. |
| "Ask Swee to plan your entire trip, from hotels…", "real-time suggestions" | Home | Replaced | Swee doesn't book hotels or read live data. |
| "$450/group" style prices in the Swee illustration | Home | Removed | Swee gives ranges only, never exact prices. |
| "Export Your Way: Download your entire journey" | Home | Replaced | `app/src/content/faqs.ts` says you cannot export. |
| "Public or Private … share your adventure with the world" | Home | Replaced | The gallery is open to accepted friends only. The in-app FAQ mentions "public albums", but no such setting exists in the code. |
| "Explore Adventures": a feed of travelers around the world, with invented profiles and like counts | Home | Section removed | There is no public feed in the app. |
| "All in one tap", "Extract Details" | Home | Reworded | Creating a trip is a short form. Email import attaches files; it doesn't read details from them. |
| "30+ years of combined MAANG experience" | About description | Removed | The page itself says "close to 30 years". |
| Sign-up with Facebook; "export your memories first" | Data deletion | Reworded | The app has Google sign-in and no export. |
| Reminders 10, 30 and 60 minutes before an activity | Never published | Not claimed | They are calculated in India time while `TRIP_TIMEZONES` is off, so they are wrong for trips elsewhere. |
| Upload counts (photos, documents) | Never published | Not claimed | The in-app FAQ and the server settings give different numbers. |
| "Members can leave a trip on their own" | Never published | Not claimed | The server allows it, but the app has no button for it. |
| Works offline, receipt scanning, currency conversion, ratings, user numbers, "no ads", "free forever" | Never published | Not claimed | Not true, or ruled out by the brief. |

## 6. Competitor facts

All checked on **22 Dec 2026**. "Not listed" means the feature isn't mentioned on the pages named, not that it doesn't exist.

| App | Fact | Source |
|---|---|---|
| Splitwise | Free for iPhone, Android and web | https://www.splitwise.com/ |
| Splitwise | Any currency (100+), offline entry, simplify debts, CSV export, recurring bills, several payers on one expense, comments, restore deleted items | https://apps.apple.com/us/app/splitwise/id458023433 |
| Splitwise | Splits equally or by percentages, shares or exact amounts | https://apps.apple.com/us/app/splitwise/id458023433 |
| Splitwise | Integrated payments: Venmo and PayPal (US only), Paytm (India only) | https://apps.apple.com/us/app/splitwise/id458023433 |
| Splitwise | Receipt scanning, currency conversion, charts and expense search are Splitwise Pro features | https://www.splitwise.com/pro |
| Splitwise | Pro lists "Add as many expenses as you like each day, with no interruptions" and an ad-free experience | https://www.splitwise.com/pro |
| Splitwise | Itinerary, trip documents, polls: not listed | https://apps.apple.com/us/app/splitwise/id458023433 |
| Wanderlog | Free app with an optional Pro subscription | https://apps.apple.com/us/app/wanderlog-travel-planner/id1476732439 |
| Wanderlog | Places on a map, route lines, distances and times between stops, real-time collaboration, edit or view permissions | https://apps.apple.com/us/app/wanderlog-travel-planner/id1476732439 |
| Wanderlog | Import reservations by forwarding emails or connecting Gmail; the App Store text lists linking Gmail and exporting to Google Maps under Pro | https://apps.apple.com/us/app/wanderlog-travel-planner/id1476732439 |
| Wanderlog | Set a budget, track expenses and split bills with a group | https://apps.apple.com/us/app/wanderlog-travel-planner/id1476732439 |
| Wanderlog | Pro list: live flight updates, AI travel assistant, offline access, route optimization, unlimited attachments, Google Maps export | https://wanderlog.com/ |
| Wanderlog | Checklists and packing lists, travel guides | https://wanderlog.com/ |
| Wanderlog | Polls or voting: not listed | https://wanderlog.com/ |

Left out because no official page we could read states it: prices of either Pro plan, any daily limit on free Splitwise expenses, and the free attachment limit in Wanderlog. The two Google Play listings and `wanderlog.com/pro` returned no readable text.

## 7. Word counts and status

Filled in from `npm run check:content` after the build.

<!-- word-counts:start -->
| Page | Words | Status |
|---|---|---|
| `/features/split-expenses` | 807 | Built, in the sitemap and llms.txt |
| `/features/shared-itinerary` | 746 | Built, in the sitemap and llms.txt |
| `/features/trip-documents` | 776 | Built, in the sitemap and llms.txt |
| `/features/group-photos` | 719 | Built, in the sitemap and llms.txt |
| `/features/polls` | 757 | Built, in the sitemap and llms.txt |
| `/features/swee-ai-assistant` | 751 | Built, in the sitemap and llms.txt |
| `/plan/bachelor-bachelorette-trip` | 840 | Built, in the sitemap and llms.txt |
| `/plan/family-reunion` | 823 | Built, in the sitemap and llms.txt |
| `/plan/friends-road-trip` | 819 | Built, in the sitemap and llms.txt |
| `/compare/splitwise` | 833 | Built, in the sitemap and llms.txt |
| `/compare/wanderlog` | 854 | Built, in the sitemap and llms.txt |
| `/help` | 960 | Built, in the sitemap and llms.txt |
| `/authors/ankan-nandi` | 73 | Built, in the sitemap and llms.txt |
| `/authors/akash-yadav` | 61 | Built, in the sitemap and llms.txt |
| `/` | 1043 | Built, in the sitemap and llms.txt |
| `/about` | 263 | Built, in the sitemap and llms.txt |
| `/careers` | 55 | Built, in the sitemap and llms.txt |
| `/blogs` | 261 | Built, in the sitemap and llms.txt |
| `/contact` | 487 | Built, in the sitemap and llms.txt |
| `/privacy` | 914 | Built, in the sitemap and llms.txt |
| `/terms` | 599 | Built, in the sitemap and llms.txt |
| `/data-deletion` | 281 | Built, noindex |
| `/careers/social-media-manager` | 161 | Built, noindex |
| `/careers/design-intern` | 175 | Built, noindex |
| `/blogs/group-trip-budget` | 1988 | Draft, to be published by a person |
| `/blogs/group-trip-ideas` | 2185 | Draft, to be published by a person |
| `/blogs/how-to-plan-a-group-trip` | 2008 | Draft, to be published by a person |
<!-- word-counts:end -->

## 8. TODO for a person

- Consent of Ankan Nandi and Akash Yadav to be named as authors, and their LinkedIn profile URLs (`frontend/src/app/lib/team.ts`). None is in the repo.
- Real app screenshots for: shared itinerary, documents, polls, Swee (feature pages) and the three guides. The pages use existing images or none; each spot has a `TODO(person)` comment.
- **Replace the two expense screenshots** used on Home and `/features/split-expenses`. They show an older app: tabs "All Expenses / Balances", a "Clear Dues" button and a "Feed" tab. The app now has Expense / Total / Balance, "Settle" and no feed.
- Publish the guides, then switch on the redirects: `frontend/aws/RUNBOOK.md` section 9.
