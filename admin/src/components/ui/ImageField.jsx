import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAsync } from '../../hooks/useAsync.js';
import { getImageStatus, removeImage, uploadImage } from '../../services/adminService.js';
import { Button } from './Button.jsx';
import { Card } from './Card.jsx';
import { ConfirmDialog } from './ConfirmDialog.jsx';
import { Thumb } from './Thumb.jsx';

const MAX_BYTES = 5 * 1024 * 1024;

// Upload, replace or remove the picture of one saved item. It talks to the API on its own (separate from the form's
// Save button), so choosing a picture never loses unsaved text in the form beside it.
export function ImageField({ kind, id, image: initial, name = '', label = 'Picture', hint, readOnly = false, ratio = 'aspect-[4/3]', onChanged }) {
  const [image, setImage] = useState(initial ?? null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [confirming, setConfirming] = useState(false);
  const input = useRef(null);
  const status = useAsync(getImageStatus, []);
  const notReady = status.data && !status.data.configured;

  useEffect(() => { setImage(initial ?? null); }, [initial, id]);

  async function choose(event) {
    const file = event.target.files?.[0];
    event.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setProblem('Choose a JPEG, PNG or WebP image.');
    if (file.size > MAX_BYTES) return setProblem('That image is larger than 5 MB. Choose a smaller one.');
    setBusy(true);
    setProblem('');
    try {
      const saved = await uploadImage(kind, id, file);
      setImage(saved.url);
      toast.success('Image saved');
      onChanged?.();
    } catch (error) {
      setProblem(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setProblem('');
    try {
      await removeImage(kind, id);
      setImage(null);
      toast.success('Image removed');
      onChanged?.();
    } catch (error) {
      setProblem(error.message);
    } finally {
      setConfirming(false);
      setBusy(false);
    }
  }

  return (
    <Card className="mb-6">
      <h2 className="text-xl font-medium text-ink">{label}</h2>
      <div className="mt-3 flex flex-wrap gap-5">
        <Thumb src={image} label={name} width={480} ratio={ratio} className="w-full max-w-[16rem] rounded-xl" />
        <div className="min-w-[12rem] flex-1">
          <p className="text-sm text-muted">{hint ?? 'JPEG, PNG or WebP, up to 5 MB. A landscape picture (4:3, about 1200 x 900) works best. For hero banners use a wide 16:9 picture (about 1600 x 900) with the main subject on the right. A picture you upload here replaces the file the website keeps in frontend/public/images for this item.'}</p>
          {notReady && <p role="alert" className="mt-3 rounded-lg bg-cream px-3 py-2 text-sm text-ink ring-1 ring-line">Image uploads are not set up yet. Add the three CLOUDINARY_ values to backend/.env and restart the server.</p>}
          {problem && <p role="alert" className="mt-3 text-sm text-danger">{problem}</p>}
          {!readOnly && (
            <div className="mt-4 flex flex-wrap gap-2">
              <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} className="sr-only" tabIndex={-1} aria-label={`Choose a picture for ${name || 'this item'}`} />
              <Button variant="secondary" size="sm" onClick={() => input.current?.click()} loading={busy} disabled={notReady}>{image ? 'Replace picture' : 'Upload picture'}</Button>
              {image && <Button variant="danger" size="sm" onClick={() => setConfirming(true)} disabled={busy}>Remove</Button>}
            </div>
          )}
        </div>
      </div>
      <ConfirmDialog open={confirming} title="Remove this picture?" message="It is deleted from the image service. You can upload another one afterwards." confirmLabel="Remove" loading={busy} onConfirm={remove} onCancel={() => setConfirming(false)} />
    </Card>
  );
}
