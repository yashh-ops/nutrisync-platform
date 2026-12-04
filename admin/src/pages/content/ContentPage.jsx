import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { CONTENT_TYPES, typeOf } from '../../constants/contentTypes.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { deleteContent, listContent, setContentPublished } from '../../services/adminService.js';
import { Thumb } from '../../components/ui/Thumb.jsx';
import ContentFormDialog from './ContentFormDialog.jsx';

const fmt = (iso) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : null);

function scheduleText(item) {
  if (!item.startsAt && !item.endsAt) return null;
  return [item.startsAt && `from ${fmt(item.startsAt)}`, item.endsAt && `until ${fmt(item.endsAt)}`].filter(Boolean).join(' ');
}

export default function ContentPage() {
  const { can } = useAuth();
  const [typeValue, setTypeValue] = useState(CONTENT_TYPES[0].value);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, item = editing it
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const type = typeOf(typeValue);

  const { data, error, loading, reload } = useAsync(() => listContent({ type: typeValue, page, limit: 15 }), [typeValue, page]);

  async function togglePublish(item) {
    const publish = item.status !== 'published';
    try {
      await setContentPublished(item.id, publish);
      toast.success(publish ? 'Published. Visitors see it within a minute.' : 'Unpublished');
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await deleteContent(pendingDelete.id);
      toast.success('Deleted');
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPendingDelete(null);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium text-ink">Content</h1>
          <p className="mt-1 text-sm text-muted">Text and links for the public landing page. Plain text only; drafts are never shown to visitors.</p>
        </div>
        {can('content.update') && <Button onClick={() => setEditing({})}>Add {type.singular}</Button>}
      </div>

      <div role="tablist" aria-label="Content type" className="mt-5 flex flex-wrap gap-2">
        {CONTENT_TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={t.value === typeValue}
            onClick={() => { setTypeValue(t.value); setPage(1); }}
            className={`rounded-md px-4 py-1.5 text-sm font-medium ${t.value === typeValue ? 'bg-brand-600 text-white' : 'bg-card text-muted ring-1 ring-line hover:bg-brand-50'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{type.help}</p>

      <Card className="mt-4 p-0">
        {loading && <div className="space-y-3 p-5" role="status" aria-label="Loading content"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /></div>}
        {error && <EmptyState title="Could not load content" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState>}
        {data && data.items.length === 0 && <EmptyState title={`No ${type.label.toLowerCase()} yet`} description={can('content.update') ? `Use "Add ${type.singular}" to create one.` : 'Nothing has been added yet.'} />}
        {data && data.items.length > 0 && (
          <ul className="divide-y divide-line">
            {data.items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 px-5 py-4">
                {type.image && <Thumb src={item.image?.url} label={item.title} width={160} ratio="" className="h-14 w-20 shrink-0 rounded-md" />}
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium text-ink">{item.title}</p>
                  {item.body && <p className="mt-0.5 line-clamp-2 break-words text-sm text-muted">{item.body}</p>}
                  <p className="mt-1 break-all text-xs text-muted">
                    {[item.slot && `Placement: ${item.slot}`, item.linkUrl && `Link: ${item.linkUrl}`, scheduleText(item), `Order ${item.sortOrder}`].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span className={`rounded px-2.5 py-0.5 text-xs font-medium ${item.status === 'published' ? 'bg-brand-50 text-brand-900' : 'bg-cream text-muted'}`}>{item.status === 'published' ? 'Published' : 'Draft'}</span>
                  {can('content.publish') && <Button variant="secondary" size="sm" onClick={() => togglePublish(item)}>{item.status === 'published' ? 'Unpublish' : 'Publish'}</Button>}
                  {can('content.update') && <Button variant="secondary" size="sm" onClick={() => setEditing(item)}>Edit</Button>}
                  {can('content.update') && (item.status !== 'published' || can('content.publish')) && <Button variant="danger" size="sm" onClick={() => setPendingDelete(item)}>Delete</Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {data && <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />}

      <ContentFormDialog
        open={editing !== null}
        type={type}
        item={editing?.id ? editing : null}
        onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); reload(); }}
        onImageChanged={reload}
      />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this item?"
        message={`"${pendingDelete?.title}" will be permanently removed.`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
