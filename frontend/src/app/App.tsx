import React from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { LazyMotion, MotionConfig } from 'motion/react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Layout from './Layout';
import Home from './pages/Home';

// Home stays in the main bundle (most common entry page); every other page is its own chunk.
const About = React.lazy(() => import('./pages/About'));
const Career = React.lazy(() => import('./pages/Career'));
const Privacy = React.lazy(() => import('./pages/Privacy'));
const Terms = React.lazy(() => import('./pages/Terms'));
const Contact = React.lazy(() => import('./pages/Contact'));
const SocialMediaManager = React.lazy(() => import('./pages/SocialMediaManager'));
const DesignIntern = React.lazy(() => import('./pages/DesignIntern'));
const DataDeletion = React.lazy(() => import('./pages/DataDeletion'));
const Blogs = React.lazy(() => import('./pages/Blogs'));
const BlogDetail = React.lazy(() => import('./pages/BlogDetail'));
const Invite = React.lazy(() => import('./pages/Invite'));
const NotFound = React.lazy(() => import('./pages/NotFound'));

const loadMotionFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default);

// On navigation, go to the top of the page, or to the #section named in the link.
function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  React.useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  // Depends on key so clicking the same #link again scrolls again.
  React.useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash, key]);

  return null;
}

export default function App() {
  return (
    <HelmetProvider>
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <ScrollManager />
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="careers" element={<Career />} />
                <Route path="careers/social-media-manager" element={<SocialMediaManager />} />
                <Route path="careers/design-intern" element={<DesignIntern />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="terms" element={<Terms />} />
                <Route path="blogs" element={<Blogs />} />
                <Route path="blogs/:id" element={<BlogDetail />} />
                <Route path="contact" element={<Contact />} />
                <Route path="data-deletion" element={<DataDeletion />} />
                <Route path="invite/:type/:token" element={<Invite />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </MotionConfig>
      </LazyMotion>
    </HelmetProvider>
  );
}
