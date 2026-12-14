import { Route, Routes } from "react-router-dom";
import { SiteLayout } from "../layouts/SiteLayout";
import { BookingPage } from "../pages/BookingPage";
import { HomePage } from "../pages/HomePage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { BlogPage } from "../pages/BlogPage";
import { PostPage } from "../pages/PostPage";
import { AdminLoginPage } from "../pages/AdminLoginPage";
import { AdminLayout } from "../components/admin/AdminLayout";
import { ProtectedRoute } from "../components/admin/ProtectedRoute";
import { DashboardPage } from "../pages/admin/DashboardPage";
import { AgendaPage } from "../pages/admin/AgendaPage";
import { AppointmentsPage } from "../pages/admin/AppointmentsPage";
import { ServicesPage } from "../pages/admin/ServicesPage";
import { CustomersPage } from "../pages/admin/CustomersPage";
import { PostsPage } from "../pages/admin/PostsPage";
import { SettingsPage } from "../pages/admin/SettingsPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="agendamento" element={<BookingPage />} />
        <Route path="blog" element={<BlogPage />} />
        <Route path="blog/:slug" element={<PostPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="agenda" element={<AgendaPage />} />
        <Route path="agendamentos" element={<AppointmentsPage />} />
        <Route path="servicos" element={<ServicesPage />} />
        <Route path="clientes" element={<CustomersPage />} />
        <Route path="blog" element={<PostsPage />} />
        <Route path="configuracoes" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
