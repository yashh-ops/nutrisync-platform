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
import { CUISINE_OPTIONS, STATUS_LABELS } from '../../constants/foodOptions.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { deleteFood, listFoodCategories, listFoods, setFoodPublished } from '../../services/adminService.js';

const sourceLabel = (food) => (food.verified ? 'Verified' : food.dataSource?.kind === 'sample' ? 'Sample' : 'Unverified');

export default function FoodsPage() {
  const { can } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const q = useDebounced(search.trim(), 300);

  const categories = useAsync(listFoodCategories, []);
  const { data, error, loading, reload } = useAsync(
    () => listFoods({ page, limit: 15, q: q || undefined, status: status || undefined, category: category || undefined }),
    [page, q, status, category]
  );

  async function togglePublish(food) {
    const publish = food.status !== 'published';
    try {
      await setFoodPublished(food.id, publish);
      toast.success(publish ? `${food.name} is now published` : `${food.name} is now a draft`);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await deleteFood(pendingDelete.id);
      toast.success('Food deleted');
      setPendingDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  const filterChange = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium text-ink">Foods</h1>
          <p className="mt-1 text-sm text-muted">Nutrition values are per 100 g or 100 ml. Only published foods are visible to the public.</p>
        </div>
        {can('nutrition.create') && <ButtonLink to="/foods/new">Add food</ButtonLink>}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="food-search" className="mb-1.5 block text-sm font-medium text-ink">Search</label>
          <input id="food-search" type="search" value={search} onChange={filterChange(setSearch)} placeholder="Name or alias"
            className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
        </div>
        <Select label="Status" value={status} onChange={filterChange(setStatus)}
          options={[{ value: '', label: 'All' }, { value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} />
        <Select label="Category" value={category} onChange={filterChange(setCategory)}
          options={[{ value: '', label: 'All categories' }, ...(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))]} />
      </div>

      <Card className="mt-6 p-0">
        {loading && (
          <div className="space-y-3 p-5" role="status" aria-label="Loading foods">
            <Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" />
          </div>
        )}
        {error && <EmptyState title="Could not load foods" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState>}
        {data && data.items.length === 0 && (
          <EmptyState title="No foods found" description={search || status || category ? 'Try changing the filters.' : 'Add your first food, or run the seed script for sample data.'} />
        )}
        {data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <caption className="sr-only">Foods</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Food</th>
                  <th scope="col" className="px-5 py-3 font-medium">Cuisine</th>
                  <th scope="col" className="px-5 py-3 font-medium">Calories</th>
                  <th scope="col" className="px-5 py-3 font-medium">Source</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((food) => (
                  <tr key={food.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3"><Thumb src={food.image?.url} label={food.name} width={120} ratio="" className="h-10 w-14 shrink-0 rounded-md" /><Link to={`/foods/${food.id}`} className="font-medium text-ink underline-offset-2 hover:underline">{food.name}</Link></span>
                      <p className="text-xs text-muted">{food.category?.name}</p>
                    </td>
                    <td className="px-5 py-3 capitalize">{food.cuisine}</td>
                    <td className="px-5 py-3">{food.nutrition.calories} kcal<span className="text-xs text-muted"> / 100 {food.baseUnit}</span></td>
                    <td className="px-5 py-3">{sourceLabel(food)}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded px-2.5 py-0.5 text-xs ${food.status === 'published' ? 'bg-brand-100 text-brand-800' : 'bg-cream text-muted ring-1 ring-line'}`}>
                        {STATUS_LABELS[food.status]}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        {can('nutrition.publish') && (
                          <Button variant="secondary" size="sm" onClick={() => togglePublish(food)}>
                            {food.status === 'published' ? 'Unpublish' : 'Publish'}
                          </Button>
                        )}
                        {can('nutrition.delete') && <Button variant="danger" size="sm" onClick={() => setPendingDelete(food)}>Delete</Button>}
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
        open={Boolean(pendingDelete)}
        title="Delete this food?"
        message={`"${pendingDelete?.name}" will be permanently removed. If you only want to hide it, unpublish it instead.`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
