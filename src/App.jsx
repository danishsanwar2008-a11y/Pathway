import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import ScrollToTop from './components/ScrollToTop';
// Add page imports here
import Landing from '@/pages/Landing';
import Quiz from '@/pages/Quiz';
import Profile from '@/pages/Profile';
import Roadmap from '@/pages/Roadmap';
import Feedback from '@/pages/Feedback';
import Explore from '@/pages/Explore';
import EcDetail from '@/pages/EcDetail';
import SearchResults from '@/pages/SearchResults';
import Progress from '@/pages/Progress';
import Guides from '@/pages/Guides';
import GuideDetail from '@/pages/GuideDetail';
import CoursePlanner from '@/pages/CoursePlanner';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/quiz" element={<Quiz />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/roadmap" element={<Roadmap />} />
      <Route path="/feedback" element={<Feedback />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/ecs/:id" element={<EcDetail />} />
      <Route path="/search" element={<SearchResults />} />
      <Route path="/progress" element={<Progress />} />
      <Route path="/guides" element={<Guides />} />
      <Route path="/guides/:slug" element={<GuideDetail />} />
      <Route path="/course-planner" element={<CoursePlanner />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

// Agentation UI-feedback toolbar, development only. Loaded lazily so it is
// left out of the production bundle entirely.
const Agentation = import.meta.env.DEV
  ? lazy(() => import('agentation').then((m) => ({ default: m.Agentation })))
  : null;

// Re-renders on route changes so annotations follow the current page.
const DevToolbar = () => {
  useLocation();
  return (
    <Suspense fallback={null}>
      <Agentation endpoint="http://localhost:4747" />
    </Suspense>
  );
};


function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      <Router>
        <ScrollToTop />
        <AppRoutes />
        {Agentation && <DevToolbar />}
      </Router>
      <Toaster />
    </QueryClientProvider>
  )
}

export default App