import { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { ImageField } from '../../components/ui/ImageField.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { isSafeLink } from '../../constants/contentTypes.js';
import { createContent, updateContent } from '../../services/adminService.js';

const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const toIso = (local) => (local ? new Date(local).toISOString() : null);

function emptyValues(type, item) {
  return {
    title: item?.title ?? '', body: item?.body ?? '', linkUrl: item?.linkUrl ?? '', linkLabel: item?.linkLabel ?? '',
    slot: item?.slot ?? type.slots?.[0]?.value ?? '', sortOrder: String(item?.sortOrder ?? 0),
    startsAt: toLocalInput(item?.startsAt), endsAt: toLocalInput(item?.endsAt),
  };
}

// Mirrors the server rules for fast feedback; the server has the final say.
function validate(type, v) {
  const errors = {};
  if (!v.title.trim()) errors.title = 'Required';
  else if (v.title.trim().length > type.titleMax) errors.title = `Use at most ${type.titleMax} characters`;
  if (/[<>]/.test(`${v.title}${v.body}${v.linkLabel}`)) errors.title = errors.title ?? 'Use plain text only (no < or >)';
  if (type.body) {
    if (type.body.required && !v.body.trim()) errors.body = 'Required';
    else if (v.body.trim().length > type.body.max) errors.body = `Use at most ${type.body.max} characters`;
  }
  const hasLink = Boolean(v.linkUrl.trim());
  if (type.link === 'required' && !hasLink) errors.linkUrl = 'Required';
  if (hasLink && !isSafeLink(v.linkUrl.trim())) errors.linkUrl = 'Use a path like /foods or a full https:// address';
  if (type.link === 'optional' && hasLink !== Boolean(v.linkLabel.trim())) errors[hasLink ? 'linkLabel' : 'linkUrl'] = 'Give both a link and its label, or neither';
  const n = Number(v.sortOrder);
  if (!Number.isInteger(n) || n < 0 || n > 1000) errors.sortOrder = 'Use a whole number from 0 to 1000';
  if (type.schedule && v.startsAt && v.endsAt && new Date(v.endsAt) <= new Date(v.startsAt)) errors.endsAt = 'The end must be after the start';
  return errors;
}

// Native <dialog>: focus is trapped and Escape closes it.
export default function ContentFormDialog({ open, type, item, onClose, onSaved, onImageChanged }) {
  const ref = useRef(null);
  const titleId = useId();
  const [values, setValues] = useState(() => emptyValues(type, item));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      setValues(emptyValues(type, item));
      setErrors({});
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) dialog.close();
  }, [open, type, item]);

  const set = (key) => (event) => setValues((v) => ({ ...v, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    const found = validate(type, values);
    setErrors(found);
    if (Object.keys(found).length) return;
    const body = {
      title: values.title.trim(), body: type.body ? values.body.trim() : '',
      linkUrl: type.link === 'none' ? '' : values.linkUrl.trim(), linkLabel: type.link === 'optional' ? values.linkLabel.trim() : '',
      slot: type.slots ? values.slot : '', sortOrder: Number(values.sortOrder),
      ...(type.schedule ? { startsAt: toIso(values.startsAt), endsAt: toIso(values.endsAt) } : {}),
    };
    setSaving(true);
    try {
      if (item) await updateContent(item.id, body);
      else await createContent({ type: type.value, ...body });
      toast.success(item ? 'Saved' : 'Created as a draft. Publish it when you are ready.');
      onSaved();
    } catch (error) {
      const fieldErrors = {};
      for (const d of error.details ?? []) fieldErrors[d.field] = d.message;
      setErrors(Object.keys(fieldErrors).length ? fieldErrors : { root: error.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-line bg-card p-6 shadow-soft backdrop:bg-ink/40"
    >
      <h2 id={titleId} className="text-xl font-medium text-ink">{item ? `Edit ${type.singular}` : `Add ${type.singular}`}</h2>
      <form onSubmit={submit} noValidate className="mt-4 space-y-4">
        {type.image && (item ? <ImageField kind="content" id={item.id} image={item.image?.url} name={item.title} onChanged={onImageChanged} ratio="aspect-[16/9]" label="Picture" /> : <p className="rounded-lg bg-cream px-3 py-2 text-sm text-muted ring-1 ring-line">Save this first, then reopen it to add a picture.</p>)}
        {errors.root && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root}</p>}
        {type.slots && <Select label={type.slotLabel} options={type.slots} value={values.slot} onChange={set('slot')} error={errors.slot} disabled={Boolean(item) && (type.value === 'seo' || type.value === 'hero')} />}
        <Input label={type.titleLabel} value={values.title} onChange={set('title')} error={errors.title} hint={`Up to ${type.titleMax} characters. Plain text only.`} />
        {type.body && (
          <div>
            <label htmlFor={`${titleId}-body`} className="mb-1.5 block text-sm font-medium text-ink">{type.body.label}</label>
            <textarea id={`${titleId}-body`} rows={type.body.max > 300 ? 5 : 3} value={values.body} onChange={set('body')} aria-invalid={errors.body ? true : undefined} className={`w-full rounded-xl border bg-card px-4 py-2.5 text-sm text-ink ${errors.body ? 'border-danger' : 'border-line'}`} />
            <p className="mt-1.5 text-xs text-muted">{values.body.length}/{type.body.max}</p>
            {errors.body && <p role="alert" className="text-xs text-danger">{errors.body}</p>}
          </div>
        )}
        {type.link !== 'none' && (
          <>
            <Input label={type.link === 'required' ? 'Link' : 'Link (optional)'} value={values.linkUrl} onChange={set('linkUrl')} error={errors.linkUrl} hint="A page on this site such as /foods, or a full https:// address." />
            {type.link === 'optional' && <Input label="Link label" value={values.linkLabel} onChange={set('linkLabel')} error={errors.linkLabel} />}
          </>
        )}
        <Input label="Sort order" type="number" inputMode="numeric" value={values.sortOrder} onChange={set('sortOrder')} error={errors.sortOrder} hint="Lower numbers appear first." />
        {type.schedule && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Show from (optional)" type="datetime-local" value={values.startsAt} onChange={set('startsAt')} error={errors.startsAt} />
            <Input label="Show until (optional)" type="datetime-local" value={values.endsAt} onChange={set('endsAt')} error={errors.endsAt} />
          </div>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>Save</Button>
        </div>
      </form>
    </dialog>
  );
}
