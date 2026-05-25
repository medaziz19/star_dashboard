import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { AnalyticsPage } from '../pages/AnalyticsPage';
import { ClaimsVerificationPage } from '../pages/ClaimsVerificationPage';
import { ContractsPage } from '../pages/ContractsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ForecastPage } from '../pages/ForecastPage';
import { LoginPage } from '../pages/LoginPage';
import { RequestDetailPage } from '../pages/RequestDetailPage';
import { RequestsPage } from '../pages/RequestsPage';
import { RiskZonesPage } from '../pages/RiskZonesPage';
import { SignupPage } from '../pages/SignupPage';

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route element={<ProtectedRoute role="admin" />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/requests/:id" element={<RequestDetailPage />} />
            <Route path="/claims-verification" element={<ClaimsVerificationPage />} />
            <Route path="/forecast" element={<ForecastPage />} />
            <Route path="/risk-zones" element={<RiskZonesPage />} />
            <Route path="/contracts" element={<ContractsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
