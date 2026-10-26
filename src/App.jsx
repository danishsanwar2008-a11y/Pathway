import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import ScrollToTop from './components/ScrollToTop';
// Add page imports here
import Landing from '@/pages/Landing';
import Quiz from '@/pages/Quiz';
import Profile from '@/pages/Profile';
import Roadmap from '@/pages/Roadmap';
import Feedback from '@/pages/Feedback';
import Explore from '@/pages/Explore';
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
      <Route path="/search" element={<SearchResults />} />
      <Route path="/progress" element={<Progress />} />
      <Route path="/guides" element={<Guides />} />
      <Route path="/guides/:slug" element={<GuideDetail />} />
      <Route path="/course-planner" element={<CoursePlanner />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      <Router>
        <ScrollToTop />
        <AppRoutes />
      </Router>
      <Toaster />
    </QueryClientProvider>
  )
}

export default App