import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout, AppLayout, AuthLayout } from './components/layout/Layouts';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { VerifyProductPage } from './pages/VerifyProductPage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { PhasePlaceholderPage } from './pages/PhasePlaceholderPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public site shell (SiteNav + SiteFooter) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/design-system" element={<DesignSystemPage />} />
          <Route
            path="/how-it-works"
            element={
              <PhasePlaceholderPage
                title="How it works"
                phase="Phase 4"
                route="/how-it-works"
              />
            }
          />
          <Route
            path="/about"
            element={
              <PhasePlaceholderPage title="About us" phase="Phase 4" route="/about" />
            }
          />
        </Route>

        {/* App case-room shell (AppRail) */}
        <Route
          path="/verify"
          element={
            <AppLayout activeRail="verify">
              <VerifyProductPage />
            </AppLayout>
          }
        />
        <Route
          path="/investigations/:id/progress"
          element={
            <AppLayout dark activeRail="verify">
              <PhasePlaceholderPage
                title="Investigation progress"
                phase="Phase 3"
                route="/investigations/:id/progress"
                dark
              />
            </AppLayout>
          }
        />
        <Route
          path="/report/preview"
          element={
            <AppLayout activeRail="report">
              <PhasePlaceholderPage
                title="Product investigation report"
                phase="Phase 3"
                route="/report/preview"
              />
            </AppLayout>
          }
        />
        <Route
          path="/report/:id"
          element={
            <AppLayout activeRail="report">
              <PhasePlaceholderPage
                title="Product investigation report"
                phase="Phase 3"
                route="/report/:id"
              />
            </AppLayout>
          }
        />
        <Route
          path="/investigations"
          element={
            <AppLayout dark activeRail="list">
              <PhasePlaceholderPage
                title="My investigations"
                phase="Phase 4"
                route="/investigations"
                dark
              />
            </AppLayout>
          }
        />

        {/* Auth split shell */}
        <Route
          path="/sign-in"
          element={
            <AuthLayout>
              <PhasePlaceholderPage title="Sign in" phase="Phase 4" route="/sign-in" />
            </AuthLayout>
          }
        />
        <Route
          path="/sign-up"
          element={
            <AuthLayout>
              <PhasePlaceholderPage title="Create account" phase="Phase 4" route="/sign-up" />
            </AuthLayout>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
