import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Plus, X } from 'lucide-react';
import { createCategory, updateCategory } from '@/api/categories';

const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export default function CategoryFormDialog({ open, category, onClose, onSaved }) {
  const isEdit = Boolean(category);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [existingImage, setExistingImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [newFile, setNewFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [fileError, setFileError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setName(category?.name || '');
    setDescription(category?.description || '');
    setIsActive(category?.isActive !== false);
    setExistingImage(category?.image?.url ? category.image : null);
    setRemoveImage(false);
    setNewFile(null);
    setPreviewUrl('');
    setFileError('');
    setError('');
    setSaving(false);
  }, [open, category]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  if (!open) return null;

  function pickFile(fileList) {
    const file = fileList?.[0];
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setFileError('Only JPG, PNG, or WebP images are allowed.');
      return;
    }
    if (file.size > MAX_SIZE) {
      setFileError('Image must be under 5 MB.');
      return;
    }
    setFileError('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setNewFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveImage(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  const showPreview = previewUrl || (!removeImage && existingImage?.url);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return setError('Category name is required.');
    const fd = new FormData();
    fd.append('name', name.trim());
    fd.append('description', description.trim());
    fd.append('isActive', String(isActive));
    if (newFile) fd.append('image', newFile);
    if (isEdit && removeImage && existingImage && !newFile) fd.append('removeImage', 'true');

    setSaving(true);
    setError('');
    try {
      if (isEdit) await updateCategory(category._id, fd);
      else await createCategory(fd);
      onSaved();
    } catch (err) {
      setError(err.message || 'Could not save the category.');
      setSaving(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label={isEdit ? 'Edit category' : 'Add category'}>
      <div className="fixed inset-0 bg-slate-900/50" onClick={saving ? undefined : onClose} />
      <div className="relative mx-auto mt-20 w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{isEdit ? 'Edit category' : 'Add category'}</h2>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Close" className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5" noValidate>
          <div className="space-y-4">
            <div>
              <label htmlFor="c-name" className="mb-1 block text-sm font-medium text-slate-700">Name *</label>
              <input id="c-name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} disabled={saving} placeholder="e.g. Cooking Equipment" />
            </div>
            <div>
              <label htmlFor="c-desc" className="mb-1 block text-sm font-medium text-slate-700">Description</label>
              <textarea id="c-desc" rows={3} className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} disabled={saving} placeholder="What belongs in this category" />
            </div>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-300"
                checked={isActive}
                disabled={saving}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span className="text-sm font-medium text-slate-700">Active — visible in the storefront</span>
            </label>
            <div>
              <span className="mb-1 block text-sm font-medium text-slate-700">Image</span>
              <div className="flex items-center gap-3">
                {showPreview ? (
                  <div className="relative">
                    <img src={previewUrl || existingImage?.url} alt="" className="h-20 w-20 rounded-lg border border-slate-200 object-cover" />
                    <button
                      type="button"
                      aria-label="Remove image"
                      disabled={saving}
                      onClick={() => {
                        if (previewUrl) {
                          URL.revokeObjectURL(previewUrl);
                          setPreviewUrl('');
                          setNewFile(null);
                        } else {
                          setRemoveImage(true);
                        }
                      }}
                      className="absolute -right-1.5 -top-1.5 rounded-full bg-danger-600 p-1 text-white shadow hover:bg-danger-700 disabled:opacity-50"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={saving}
                    className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 text-slate-400 hover:border-brand-400 hover:text-brand-500 disabled:opacity-50"
                  >
                    <ImagePlus size={20} />
                    <span className="text-[10px] font-medium">Add image</span>
                  </button>
                )}
                {showPreview ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={saving}
                    className="text-sm font-medium text-brand-600 hover:text-brand-700 disabled:opacity-50"
                  >
                    Replace image
                  </button>
                ) : null}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => pickFile(e.target.files)}
              />
              {fileError ? <p className="mt-2 text-xs text-danger-700" role="alert">{fileError}</p> : null}
            </div>
          </div>

          {error ? (
            <p className="mt-4 rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700" role="alert">{error}</p>
          ) : null}

          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={onClose} disabled={saving} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : null}
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
