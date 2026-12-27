import { Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Skeleton } from './components/ui/Skeleton.jsx';
import { Button } from './components/ui/Button.jsx';
import StatusPage from './components/common/StatusPage.jsx';
import { useAuth } from './hooks/useAuth.js';
import AdaptiveLayout from './layouts/AdaptiveLayout.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import DashboardPage from './pages/dashboard/DashboardPage.jsx';
import ForbiddenPage from './pages/errors/ForbiddenPage.jsx';
import NotFoundPage from './pages/errors/NotFoundPage.jsx';
import UnauthorizedPage from './pages/errors/UnauthorizedPage.jsx';
import ExerciseDetailPage from './pages/exercises/ExerciseDetailPage.jsx';
import ExercisesPage from './pages/exercises/ExercisesPage.jsx';
import FoodDetailPage from './pages/foods/FoodDetailPage.jsx';
import AddFoodPage from './pages/foods/AddFoodPage.jsx';
import FoodsPage from './pages/foods/FoodsPage.jsx';
import HomePage from './pages/home/HomePage.jsx';
import TemplateDetailPage from './pages/meal-plans/TemplateDetailPage.jsx';
import TemplatesPage from './pages/meal-plans/TemplatesPage.jsx';
import MealPlanPage from './pages/meal-plans/MealPlanPage.jsx';
import MealPlansPage from './pages/meal-plans/MealPlansPage.jsx';
import ShoppingListPage from './pages/meal-plans/ShoppingListPage.jsx';
import RecipeDetailPage from './pages/recipes/RecipeDetailPage.jsx';
import RecipesPage from './pages/recipes/RecipesPage.jsx';
import MyWorkoutFormPage from './pages/workouts/MyWorkoutFormPage.jsx';
import MyWorkoutsPage from './pages/workouts/MyWorkoutsPage.jsx';
import StartWorkoutPage from './pages/workouts/StartWorkoutPage.jsx';
import WorkoutHistoryPage from './pages/workouts/WorkoutHistoryPage.jsx';
import WorkoutSessionPage from './pages/workouts/WorkoutSessionPage.jsx';
import WorkoutPlanDetailPage from './pages/workouts/WorkoutPlanDetailPage.jsx';
import WorkoutPlansPage from './pages/workouts/WorkoutPlansPage.jsx';
import GoalsPage from './pages/progress/GoalsPage.jsx';
import MeasurementsPage from './pages/progress/MeasurementsPage.jsx';
import ProgressPage from './pages/progress/ProgressPage.jsx';
import OnboardingPage from './pages/onboarding/OnboardingPage.jsx';
import HydrationPage from './pages/hydration/HydrationPage.jsx';
import DiaryPage from './pages/meals/DiaryPage.jsx';
import ProfilePage from './pages/profile/ProfilePage.jsx';
import RequireOnboarding from './routes/RequireOnboarding.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import PublicOnlyRoute from './routes/PublicOnlyRoute.jsx';

export default function App() {
  const { status, retry } = useAuth();

  // Wait until we know whether the visitor is signed in, so protected pages never flash.
  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-md space-y-4 px-6 py-24" role="status" aria-label="Loading">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <StatusPage title="Can't reach NutriSync" message="The server isn't responding. Check your connection and try again.">
        <Button onClick={retry}>Try again</Button>
      </StatusPage>
    );
  }

  return (
    <>
      <Toaster
        position="top-center"
        containerStyle={{ top: 'max(1rem, env(safe-area-inset-top))' }}
        toastOptions={{
          duration: 4000,
          style: { background: '#203B2C', color: '#fff', borderRadius: '12px', fontSize: '14px', padding: '12px 16px' },
          success: { iconTheme: { primary: '#BFD0B7', secondary: '#203B2C' } },
          error: { style: { background: '#8F3324', color: '#fff', borderRadius: '12px', fontSize: '14px', padding: '12px 16px' }, iconTheme: { primary: '#fff', secondary: '#8F3324' } },
        }}
      />
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route element={<AdaptiveLayout />}>
          <Route path="/foods" element={<FoodsPage />} />
          <Route path="/foods/:id" element={<FoodDetailPage />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/recipes/:id" element={<RecipeDetailPage />} />
          <Route path="/workouts" element={<WorkoutPlansPage />} />
          <Route path="/workouts/:id" element={<WorkoutPlanDetailPage />} />
          <Route path="/exercises" element={<ExercisesPage />} />
          <Route path="/exercises/:id" element={<ExerciseDetailPage />} />
        </Route>

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route element={<RequireOnboarding />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/diary" element={<DiaryPage />} />
              <Route path="/add-food" element={<AddFoodPage />} />
              <Route path="/start-workout" element={<StartWorkoutPage />} />
              <Route path="/hydration" element={<HydrationPage />} />
              <Route path="/meal-plans" element={<MealPlansPage />} />
              <Route path="/meal-plans/templates" element={<TemplatesPage />} />
              <Route path="/meal-plans/templates/:id" element={<TemplateDetailPage />} />
              <Route path="/meal-plans/:id" element={<MealPlanPage />} />
              <Route path="/shopping-list" element={<ShoppingListPage />} />
              <Route path="/my-workouts" element={<MyWorkoutsPage />} />
              <Route path="/my-workouts/new" element={<MyWorkoutFormPage />} />
              <Route path="/my-workouts/:id" element={<MyWorkoutFormPage />} />
              <Route path="/workout-history" element={<WorkoutHistoryPage />} />
              <Route path="/log/:id" element={<WorkoutSessionPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/progress/goals" element={<GoalsPage />} />
              <Route path="/progress/measurements" element={<MeasurementsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Route>
        </Route>

        <Route path="/401" element={<UnauthorizedPage />} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
