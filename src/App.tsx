import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { LightboxModal } from './components/LightboxModal';
import { LoadingCurtain } from './components/LoadingCurtain';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { VideoModal } from './components/VideoModal';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { AuthProvider } from './context/AuthContext';
import { StudioProvider } from './context/StudioContext';
import { AboutPage } from './pages/AboutPage';
import { BookPage } from './pages/BookPage';
import { ContactPage } from './pages/ContactPage';
import { FilmsPage } from './pages/FilmsPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ServicesPage } from './pages/ServicesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-charcoal-950 text-ivory-100">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

function AppShell() {
  const [showCurtain, setShowCurtain] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowCurtain(false), 950);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <AnimatePresence>{showCurtain && <LoadingCurtain />}</AnimatePresence>
      <ScrollToTop />
      <Routes>
        <Route
          path="/"
          element={
            <PublicLayout>
              <HomePage />
            </PublicLayout>
          }
        />
        <Route
          path="/about"
          element={
            <PublicLayout>
              <AboutPage />
            </PublicLayout>
          }
        />
        <Route
          path="/portfolio"
          element={
            <PublicLayout>
              <PortfolioPage />
            </PublicLayout>
          }
        />
        <Route
          path="/films"
          element={
            <PublicLayout>
              <FilmsPage />
            </PublicLayout>
          }
        />
        <Route
          path="/services"
          element={
            <PublicLayout>
              <ServicesPage />
            </PublicLayout>
          }
        />
        <Route
          path="/book"
          element={
            <PublicLayout>
              <BookPage />
            </PublicLayout>
          }
        />
        <Route
          path="/contact"
          element={
            <PublicLayout>
              <ContactPage />
            </PublicLayout>
          }
        />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={
            <PublicLayout>
              <NotFoundPage />
            </PublicLayout>
          }
        />
      </Routes>
      <LightboxModal />
      <VideoModal />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StudioProvider>
          <AppShell />
        </StudioProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
