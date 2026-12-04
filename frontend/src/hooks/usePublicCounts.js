import { useAsync } from './useAsync.js';
import { listFoods } from '../services/foodService.js';
import { listRecipes } from '../services/recipeService.js';
import { listExercises, listWorkoutPlans } from '../services/workoutService.js';

// How much is in the library, read from the real lists (one item per request, only the total is used).
// If any request fails (for example public browsing is off) there are no counts and the strip is simply not shown.
export function usePublicCounts() {
  const { data } = useAsync(async () => {
    const [foods, recipes, exercises, plans] = await Promise.all([
      listFoods({ limit: 1 }), listRecipes({ limit: 1 }), listExercises({ limit: 1 }), listWorkoutPlans({ limit: 1 }),
    ]);
    return { foods: foods.pagination.total, recipes: recipes.pagination.total, exercises: exercises.pagination.total, plans: plans.pagination.total };
  }, []);
  return data;
}
