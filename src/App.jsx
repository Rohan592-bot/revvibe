import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { AppStateProvider } from './context/AppStateContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CompareDock from './components/CompareDock';
import RideDetailModal from './components/RideDetailModal';
import LandingPage from './pages/LandingPage';
import ExplorePage from './pages/ExplorePage';
import Questionnaire from './pages/Questionnaire';
import ResultsPage from './pages/ResultsPage';
import ComparisonPage from './pages/ComparisonPage';
import GaragePage from './pages/GaragePage';
import AiBikeHubPage from './pages/AiBikeHubPage';
import NotFoundPage from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppStateProvider>
        <Router>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/questionnaire" element={<Questionnaire />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/comparison" element={<ComparisonPage />} />
                <Route path="/garage" element={<GaragePage />} />
                <Route path="/ai" element={<AiBikeHubPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
            <CompareDock />
            <RideDetailModal />
          </div>
          <Analytics />
        </Router>
      </AppStateProvider>
    </MotionConfig>
  );
}
