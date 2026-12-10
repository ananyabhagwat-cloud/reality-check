import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout, AppLayout, AuthLayout } from './components/layout/Layouts';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { VerifyProductPage } from './pages/VerifyProductPage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { PhasePlaceholderPage } from './pages/PhasePlaceholderPage';
import { AuthPage } from './pages/AuthPage';
import { InvestigationsPage } from './pages/InvestigationsPage';
import { InvestigationProgressPage } from './pages/InvestigationProgressPage';
import { ReportPage } from './pages/ReportPage';

export default function App() {
  return <BrowserRouter><Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/design-system" element={<DesignSystemPage />} />
      <Route path="/how-it-works" element={<PhasePlaceholderPage title="How it works" phase="Live investigation workflow" route="/how-it-works" />} />
      <Route path="/about" element={<PhasePlaceholderPage title="About us" phase="Reality Check" route="/about" />} />
    </Route>
    <Route path="/verify" element={<AppLayout activeRail="verify"><VerifyProductPage /></AppLayout>} />
    <Route path="/investigations" element={<AppLayout dark activeRail="list"><InvestigationsPage /></AppLayout>} />
    <Route path="/investigations/:id/progress" element={<AppLayout dark activeRail="verify"><InvestigationProgressPage /></AppLayout>} />
    <Route path="/report/preview" element={<AppLayout activeRail="report"><PhasePlaceholderPage title="Product investigation report" phase="Report example" route="/report/preview" /></AppLayout>} />
    <Route path="/report/:id" element={<AppLayout activeRail="report"><ReportPage /></AppLayout>} />
    <Route path="/sign-in" element={<AuthLayout><AuthPage mode="sign-in" /></AuthLayout>} />
    <Route path="/sign-up" element={<AuthLayout><AuthPage mode="sign-up" /></AuthLayout>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></BrowserRouter>;
}
