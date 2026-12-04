import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { STATUS_LABELS } from '../../constants/foodOptions.js';
import { MEAL_LABELS } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { deleteRecipe, listRecipes, setRecipePublished } from '../../services/adminService.js';

export default function RecipesPage() {
  const { can } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const q = useDebounced(search.trim(), 300);

  const { data, error, loading, reload } = useAsync(
    () => listRecipes({ page, limit: 15, q: q || undefined, status: status || undefined }),
    [page, q, status]
  );

  async function togglePublish(recipe) {
    const publish = recipe.status !== 'published';
    try {
      await setRecipePublished(recipe.id, publish);
      toast.success(publish ? `${recipe.name} is now published` : `${recipe.name} is now a draft`);
      reload();
    } catch (err) {
      toast.error(err.message); // for example: an ingredient food is not published yet
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await deleteRecipe(pendingDelete.id);
      toast.success('Recipe deleted');
      setPendingDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message); // for example: the recipe is in someone's meal plan
      setPendingDelete(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium text-ink">Recipes</h1>
          <p className="mt-1 text-sm text-muted">Nutrition is calculated from the ingredient foods. A recipe can be published once all its foods are.</p>
        </div>
        {can('nutrition.create') && <ButtonLink to="/recipes/new">Add recipe</ButtonLink>}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="recipe-search" className="mb-1.5 block text-sm font-medium text-ink">Search</label>
          <input id="recipe-search" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Recipe name"
            className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
        </div>
        <Select label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          options={[{ value: '', label: 'All' }, { value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} />
      </div>

      <Card className="mt-6 p-0">
        {loading && !data && <div className="space-y-3 p-5" role="status" aria-label="Loading recipes"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>}
        {error && <EmptyState title="Could not load recipes" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState>}
        {data && data.items.length === 0 && <EmptyState title="No recipes found" description={search || status ? 'Try changing the filters.' : 'Add your first recipe.'} />}
        {data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <caption className="sr-only">Recipes</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Recipe</th>
                  <th scope="col" className="px-5 py-3 font-medium">Time</th>
                  <th scope="col" className="px-5 py-3 font-medium">Calories</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((recipe) => (
                  <tr key={recipe.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3"><Thumb src={recipe.image} label={recipe.name} width={120} ratio="" className="h-10 w-14 shrink-0 rounded-md" /><Link to={`/recipes/${recipe.id}`} className="font-medium text-ink underline-offset-2 hover:underline">{recipe.name}</Link></span>
                      <p className="text-xs text-muted">{recipe.mealTypes.map((m) => MEAL_LABELS[m]).join(', ')} · makes {recipe.servings}</p>
                    </td>
                    <td className="px-5 py-3">{recipe.totalMinutes} min</td>
                    <td className="px-5 py-3">{recipe.nutritionPerServing.calories} kcal<span className="text-xs text-muted"> / serving</span></td>
                    <td className="px-5 py-3">
                      <span className={`rounded px-2.5 py-0.5 text-xs ${recipe.status === 'published' ? 'bg-brand-100 text-brand-800' : 'bg-cream text-muted ring-1 ring-line'}`}>{STATUS_LABELS[recipe.status]}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        {can('nutrition.publish') && <Button variant="secondary" size="sm" onClick={() => togglePublish(recipe)}>{recipe.status === 'published' ? 'Unpublish' : 'Publish'}</Button>}
                        {can('nutrition.delete') && <Button variant="danger" size="sm" onClick={() => setPendingDelete(recipe)}>Delete</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data && <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />}

      <ConfirmDialog
        open={Boolean(pendingDelete)} title="Delete this recipe?" confirmLabel="Delete" loading={busy}
        message={`"${pendingDelete?.name}" will be permanently removed. If you only want to hide it, unpublish it instead.`}
        onConfirm={confirmDelete} onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
