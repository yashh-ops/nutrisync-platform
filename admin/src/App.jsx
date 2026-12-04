import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import StatusPage from './components/common/StatusPage.jsx';
import { Button } from './components/ui/Button.jsx';
import { Skeleton } from './components/ui/Skeleton.jsx';
import { useAuth } from './hooks/useAuth.js';
import AdminLayout from './layouts/AdminLayout.jsx';
import AdminDetailPage from './pages/admins/AdminDetailPage.jsx';
import AdminsPage from './pages/admins/AdminsPage.jsx';
import CreateAdminPage from './pages/admins/CreateAdminPage.jsx';
import AuditLogsPage from './pages/audit-logs/AuditLogsPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import ContentPage from './pages/content/ContentPage.jsx';
import ExerciseFormPage from './pages/exercises/ExerciseFormPage.jsx';
import ExercisesPage from './pages/exercises/ExercisesPage.jsx';
import FoodCategoriesPage from './pages/food-categories/FoodCategoriesPage.jsx';
import FoodFormPage from './pages/foods/FoodFormPage.jsx';
import FoodsPage from './pages/foods/FoodsPage.jsx';
import ReportsPage from './pages/reports/ReportsPage.jsx';
import SettingsPage from './pages/settings/SettingsPage.jsx';
import UserDetailPage from './pages/users/UserDetailPage.jsx';
import UsersPage from './pages/users/UsersPage.jsx';
import WorkoutPlanFormPage from './pages/workout-plans/WorkoutPlanFormPage.jsx';
import WorkoutPlansPage from './pages/workout-plans/WorkoutPlansPage.jsx';
import TemplateFormPage from './pages/meal-plan-templates/TemplateFormPage.jsx';
import TemplatesPage from './pages/meal-plan-templates/TemplatesPage.jsx';
import RecipeFormPage from './pages/recipes/RecipeFormPage.jsx';
import RecipesPage from './pages/recipes/RecipesPage.jsx';
import DashboardPage from './pages/dashboard/DashboardPage.jsx';
import NotFoundPage from './pages/errors/NotFoundPage.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import PublicOnlyRoute from './routes/PublicOnlyRoute.jsx';

export default function App() {
  const { status, retry } = useAuth();

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-md space-y-4 px-6 py-24" role="status" aria-label="Loading">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <StatusPage title="Can't reach the server" message="The API isn't responding. Check your connection and try again.">
        <Button onClick={retry}>Try again</Button>
      </StatusPage>
    );
  }

  return (
    <>
      <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route element={<ProtectedRoute permission="nutrition.view" />}>
              <Route path="/foods" element={<FoodsPage />} />
              <Route path="/foods/:id" element={<FoodFormPage />} />
              <Route path="/food-categories" element={<FoodCategoriesPage />} />
              <Route path="/recipes" element={<RecipesPage />} />
              <Route path="/recipes/:id" element={<RecipeFormPage />} />
              <Route path="/meal-plan-templates" element={<TemplatesPage />} />
              <Route path="/meal-plan-templates/:id" element={<TemplateFormPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="settings.view" />}>
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="content.view" />}>
              <Route path="/content" element={<ContentPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="analytics.view" />}>
              <Route path="/reports" element={<ReportsPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="users.view" />}>
              <Route path="/users" element={<UsersPage />} />
              <Route path="/users/:id" element={<UserDetailPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="workouts.view" />}>
              <Route path="/exercises" element={<ExercisesPage />} />
              <Route path="/exercises/:id" element={<ExerciseFormPage />} />
              <Route path="/workout-plans" element={<WorkoutPlansPage />} />
              <Route path="/workout-plans/:id" element={<WorkoutPlanFormPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="workouts.create" />}>
              <Route path="/exercises/new" element={<ExerciseFormPage />} />
              <Route path="/workout-plans/new" element={<WorkoutPlanFormPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="nutrition.create" />}>
              <Route path="/foods/new" element={<FoodFormPage />} />
              <Route path="/recipes/new" element={<RecipeFormPage />} />
            </Route>
            <Route element={<ProtectedRoute permission="admins.view" />}>
              <Route path="/admins" element={<AdminsPage />} />
              <Route path="/admins/:id" element={<AdminDetailPage />} />
              <Route element={<ProtectedRoute permission={['admins.create', 'admins.assign_roles']} />}>
                <Route path="/admins/new" element={<CreateAdminPage />} />
              </Route>
            </Route>
            <Route element={<ProtectedRoute permission="audit_logs.view" />}>
              <Route path="/audit-logs" element={<AuditLogsPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
