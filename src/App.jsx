import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './Components/Navbar/Navbar';
import Collections from './Components/Collections/Collections';
import NewArrivals from './Components/NewArrivals/NewArrivals';
import BlouseCollection from './Components/BlouseCollection/BlouseCollection';
import AboutUs from './Components/AboutUs/AboutUs';
import Banner from './Components/Banner/Banner';
import ContactUs from './Components/ContactUs/ContactUs';
import { SearchProvider } from './contexts/SearchContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

const ViewAllBlouses = lazy(() => import('./Components/AllBlouseCollections/ViewAllBlouses'));
const AdminLogin = lazy(() => import('./Components/Admin/AdminLogin'));
const AdminPanel = lazy(() => import('./Components/Admin/AdminPanel'));

function ScrollToSection() {
  const location = useLocation();
  useEffect(() => {
    const id = location.state?.scrollTo;
    if (id) {
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  }, [location]);
  return null;
}

function ProtectedRoute({ children }) {
  const { session, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#888' }}>
      Loading…
    </div>
  );
  return session ? children : <Navigate to="/admin/login" replace />;
}

const PageLoader = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#888' }}>
    <div style={{ width: 32, height: 32, border: '3px solid #e8e8e8', borderTopColor: '#8b1a1a', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

const AppRoutes = () => (
  <>
    <ScrollToSection />
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route path="/" element={
        <>
          <Navbar />
          <Banner />
          <Collections />
          <NewArrivals />
          <BlouseCollection />
          <AboutUs />
          <ContactUs />
        </>
      } />
      <Route path="/blouses/all" element={
        <>
          <Navbar />
          <ViewAllBlouses />
        </>
      } />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={
        <ProtectedRoute>
          <AdminPanel />
        </ProtectedRoute>
      } />
    </Routes>
    </Suspense>
  </>
);

const App = () => (
  <AuthProvider>
    <SearchProvider>
      <Router>
        <AppRoutes />
      </Router>
    </SearchProvider>
  </AuthProvider>
);

export default App;
