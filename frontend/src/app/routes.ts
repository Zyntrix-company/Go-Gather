import { index, route, type RouteConfig } from '@react-router/dev/routes';

// Every route without a parameter is pre-rendered, and listed in sitemap.xml and llms.txt unless it
// is noindex. Paths with a parameter come from react-router.config.ts.
export default [
  index('pages/Home.tsx'),
  route('about', 'pages/About.tsx'),
  route('authors/:slug', 'pages/Author.tsx'),
  route('features/split-expenses', 'pages/features/SplitExpenses.tsx'),
  route('features/shared-itinerary', 'pages/features/SharedItinerary.tsx'),
  route('features/trip-documents', 'pages/features/TripDocuments.tsx'),
  route('features/group-photos', 'pages/features/GroupPhotos.tsx'),
  route('features/polls', 'pages/features/Polls.tsx'),
  route('features/swee-ai-assistant', 'pages/features/SweeAiAssistant.tsx'),
  route('plan/bachelor-bachelorette-trip', 'pages/plan/BachelorBacheloretteTrip.tsx'),
  route('plan/family-reunion', 'pages/plan/FamilyReunion.tsx'),
  route('plan/friends-road-trip', 'pages/plan/FriendsRoadTrip.tsx'),
  route('compare/splitwise', 'pages/compare/Splitwise.tsx'),
  route('compare/wanderlog', 'pages/compare/Wanderlog.tsx'),
  route('help', 'pages/Help.tsx'),
  route('careers', 'pages/Career.tsx'),
  route('careers/social-media-manager', 'pages/SocialMediaManager.tsx'),
  route('careers/design-intern', 'pages/DesignIntern.tsx'),
  route('privacy', 'pages/Privacy.tsx'),
  route('terms', 'pages/Terms.tsx'),
  route('blogs', 'pages/Blogs.tsx'),
  route('blogs/:id', 'pages/BlogDetail.tsx'),
  route('contact', 'pages/Contact.tsx'),
  route('data-deletion', 'pages/DataDeletion.tsx'),
  route('invite/:type/:token', 'pages/Invite.tsx'),
  route('*', 'pages/NotFound.tsx'),
] satisfies RouteConfig;
