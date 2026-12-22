import { index, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('pages/Home.tsx'),
  route('about', 'pages/About.tsx'),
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
