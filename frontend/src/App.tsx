import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { PageTransition } from './components/PageTransition';
import { sidebarLinks } from './data/dashboard';
import { getInvoices } from './api/invoices';
import { getPatients } from './api/patients';
import {
  AnalyticsPage,
  AIAssistantPage,
  BillingPage,
  DashboardPage,
  DoctorsPage,
  EnterTestsPage,
  InventoryPage,
  NewPatientPage,
  NotFoundPage,
  PatientDetailsPage,
  PatientsPage,
  ReportsPage,
  ReportPreviewPage,
  SampleTrackingPage,
  SettingsPage,
  SystemLogsPage,
  TestEntryPage,
  UsersRolesPage,
  AddTestsPage,
  GenerateBillPage,
} from './pages';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppContent() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile sidebar whenever the page route changes
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [pathname]);

  return (
    <div className="app-shell min-h-screen text-slate-900">
      <Sidebar 
        links={sidebarLinks} 
        isOpen={isMobileSidebarOpen} 
        onClose={() => setIsMobileSidebarOpen(false)} 
      />

      <div className="app-layout">
        <main className="main-content">
          <Topbar onMenuClick={() => setIsMobileSidebarOpen(true)} />
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<PageTransition><DashboardPage /></PageTransition>} />
            <Route path="/patients" element={<PageTransition><PatientsPage /></PageTransition>} />
            <Route path="/patients/new" element={<PageTransition><NewPatientPage /></PageTransition>} />
            <Route path="/patients/:patientId/edit" element={<PageTransition><NewPatientPage /></PageTransition>} />
            <Route path="/patients/:patientId" element={<PageTransition><PatientDetailsPage /></PageTransition>} />
            <Route path="/test-entry" element={<PageTransition><TestEntryPage /></PageTransition>} />
            <Route path="/test-entry/:patientId" element={<PageTransition><TestEntryPage /></PageTransition>} />
            <Route path="/enter-tests/:patientId" element={<PageTransition><EnterTestsPage /></PageTransition>} />
            <Route path="/add-tests" element={<PageTransition><AddTestsPage /></PageTransition>} />
            <Route path="/add-tests/:patientId" element={<PageTransition><AddTestsPage /></PageTransition>} />
            <Route path="/reports" element={<PageTransition><ReportsPage /></PageTransition>} />
            <Route path="/reports/preview/:patientId" element={<PageTransition><ReportPreviewPage /></PageTransition>} />
            <Route path="/billing" element={<PageTransition><BillingPage /></PageTransition>} />
            <Route path="/generate-bill" element={<PageTransition><GenerateBillPage /></PageTransition>} />
            <Route path="/generate-bill/:patientId" element={<PageTransition><GenerateBillPage /></PageTransition>} />
            <Route path="/doctors" element={<PageTransition><DoctorsPage /></PageTransition>} />
            <Route path="/sample-tracking" element={<PageTransition><SampleTrackingPage /></PageTransition>} />
            <Route path="/analytics" element={<PageTransition><AnalyticsPage /></PageTransition>} />
            <Route path="/ai-assistant" element={<PageTransition><AIAssistantPage /></PageTransition>} />
            <Route path="/inventory" element={<PageTransition><InventoryPage /></PageTransition>} />
            <Route path="/settings" element={<PageTransition><SettingsPage /></PageTransition>} />
            <Route path="/users-and-roles" element={<PageTransition><UsersRolesPage /></PageTransition>} />
            <Route path="/system-logs" element={<PageTransition><SystemLogsPage /></PageTransition>} />
            <Route path="*" element={<PageTransition><NotFoundPage /></PageTransition>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  useEffect(() => {
    const preloadData = async () => {
      await Promise.all([
        getPatients().catch(() => []),
        getInvoices().catch(() => []),
      ]);
    };

    preloadData();
  }, []);

  return (
    <HashRouter>
      <ScrollToTop />
      <AppContent />
    </HashRouter>
  );
}

export default App;
