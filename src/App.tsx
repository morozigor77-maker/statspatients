import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { PrivateRoute } from '@/router/PrivateRoute'
import { Layout } from '@/components/layout/Layout'
import { LoginPage } from '@/pages/LoginPage'
import { ReportsPage } from '@/pages/ReportsPage'
import { ReportDetailPage } from '@/pages/ReportDetailPage'


// Заглушки сторінок — замінимо пізніше
const DashboardPage = () => (
  <div className="p-6 text-stone-100">Дашборд (в розробці)</div>
)



const AnalyticsPage = () => (
  <div className="p-6 text-stone-100">Аналітика (в розробці)</div>
)
const AdminPage = () => (
  <div className="p-6 text-stone-100">Адмін (в розробці)</div>
)

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route
              path="/dashboard"
              element={
                <PrivateRoute allowedRoles={['admin', 'observer']}>
                  <DashboardPage />
                </PrivateRoute>
              }
            />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/reports/:id" element={<ReportDetailPage />} />
            <Route
              path="/analytics"
              element={
                <PrivateRoute allowedRoles={['admin', 'observer']}>
                  <AnalyticsPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AdminPage />
                </PrivateRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}