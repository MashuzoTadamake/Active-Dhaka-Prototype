import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AccountsPage } from "@/pages/accounts";
import { DemoProvider } from "@/components/demo-context";
import { Layout } from "@/components/layout";
import { DashboardLayout } from "@/components/dashboard-layout";
import { HomePage } from "@/pages/home";
import { ExplorePage } from "@/pages/explore";
import { ActivityDetailsPage } from "@/pages/activity-details";
import { MyActivitiesPage } from "@/pages/my-activities";
import { ProfilePage } from "@/pages/profile";
import { OrganizerPage } from "@/pages/organizer";
import { AdminPage } from "@/pages/admin";
import { NotFoundPage } from "@/pages/not-found";

export default function App() {
  return (
    <BrowserRouter>
      <DemoProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<AccountsPage key="login" />} />
            <Route
              path="register"
              element={<AccountsPage key="register" registration />}
            />
            <Route path="explore" element={<ExplorePage />} />
            <Route
              path="activities/:activityId"
              element={<ActivityDetailsPage />}
            />
            <Route element={<DashboardLayout />}>
              <Route path="my-activities" element={<MyActivitiesPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="organizer" element={<OrganizerPage />} />
              <Route path="admin" element={<AdminPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </DemoProvider>
    </BrowserRouter>
  );
}
