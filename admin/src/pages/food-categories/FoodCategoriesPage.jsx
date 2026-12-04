import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { createFoodCategory, deleteFoodCategory, listFoodCategories, updateFoodCategory } from '../../services/adminService.js';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter a name').max(60, 'Use at most 60 characters'),
  description: z.string().trim().max(200, 'Use at most 200 characters'),
  sortOrder: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? 0 : Number(v)),
    z.number({ invalid_type_error: 'Enter a number' }).int('Use a whole number').min(0, 'Use 0 to 1000').max(1000, 'Use 0 to 1000')
  ),
});

// Native <dialog>: focus is trapped and Escape closes it.
function CategoryDialog({ open, category, onClose, onSaved }) {
  const ref = useRef(null);
  const titleId = useId();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', description: '', sortOrder: 0 },
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      reset({ name: category?.name ?? '', description: category?.description ?? '', sortOrder: category?.sortOrder ?? 0 });
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) dialog.close();
  }, [open, category, reset]);

  async function onSubmit(values) {
    try {
      if (category) await updateFoodCategory(category.id, values);
      else await createFoodCategory(values);
      toast.success(category ? 'Category saved' : 'Category created');
      onSaved();
    } catch (error) {
      setError(error.code === 'CATEGORY_EXISTS' ? 'name' : 'root.server', { type: 'server', message: error.message });
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-card p-6 shadow-soft backdrop:bg-ink/40"
    >
      <h2 id={titleId} className="text-xl font-medium text-ink">{category ? 'Edit category' : 'Add category'}</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
        {errors.root?.server && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>}
        <Input label="Name" error={errors.name?.message} {...register('name')} />
        <Input label="Description (optional)" error={errors.description?.message} {...register('description')} />
        <Input label="Sort order" type="number" inputMode="numeric" hint="Lower numbers appear first." error={errors.sortOrder?.message} {...register('sortOrder')} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isSubmitting}>Save</Button>
        </div>
      </form>
    </dialog>
  );
}

export default function FoodCategoriesPage() {
  const { can } = useAuth();
  const { data, error, loading, reload } = useAsync(listFoodCategories, []);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, category = editing it
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  async function confirmDelete() {
    setBusy(true);
    try {
      await deleteFoodCategory(pendingDelete.id);
      toast.success('Category deleted');
      setPendingDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message); // for example: the category still has foods
      setPendingDelete(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium text-ink">Food categories</h1>
          <p className="mt-1 text-sm text-muted">Used to group and filter foods.</p>
        </div>
        {can('nutrition.create') && <Button onClick={() => setEditing({})}>Add category</Button>}
      </div>

      <Card className="mt-6 p-0">
        {loading && <div className="space-y-3 p-5" role="status" aria-label="Loading categories"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>}
        {error && <EmptyState title="Could not load categories" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState>}
        {data && data.length === 0 && <EmptyState title="No categories yet" description="Add a category before adding foods." />}
        {data && data.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <caption className="sr-only">Food categories</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Name</th>
                  <th scope="col" className="px-5 py-3 font-medium">Foods</th>
                  <th scope="col" className="px-5 py-3 font-medium">Order</th>
                  <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.map((category) => (
                  <tr key={category.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-medium text-ink">{category.name}</p>
                      {category.description && <p className="text-xs text-muted">{category.description}</p>}
                    </td>
                    <td className="px-5 py-3">{category.foodCount}</td>
                    <td className="px-5 py-3">{category.sortOrder}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        {can('nutrition.update') && <Button variant="secondary" size="sm" onClick={() => setEditing(category)}>Edit</Button>}
                        {can('nutrition.delete') && <Button variant="danger" size="sm" onClick={() => setPendingDelete(category)}>Delete</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <CategoryDialog
        open={editing !== null}
        category={editing?.id ? editing : null}
        onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); reload(); }}
      />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this category?"
        message={`"${pendingDelete?.name}" will be removed. Categories that still contain foods cannot be deleted.`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
