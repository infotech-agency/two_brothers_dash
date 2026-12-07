import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import { createProduct, updateProduct } from '@/api/products';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

const MAX_IMAGES = 5;
const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const emptyForm = {
  name: '',
  itemCode: '',
  category: '',
  description: '',
  price: '',
  stock: '',
  dimensions: '',
  material: '',
  capacity: '',
  power: '',
  isActive: true,
};

function specRowsFrom(product) {
  const specs = product?.specifications;
  if (Array.isArray(specs) && specs.length > 0) {
    return specs.map((s) => ({ key: s.key || '', value: s.value || '' }));
  }
  if (specs && typeof specs === 'object') {
    return Object.entries(specs).map(([key, value]) => ({ key, value: String(value) }));
  }
  return [{ key: '', value: '' }];
}

function toRows(product) {
  return {
    ...emptyForm,
    name: product?.name || '',
    itemCode: product?.itemCode || '',
    category: typeof product?.category === 'object' ? product?.category?._id || '' : product?.category || '',
    description: product?.description || '',
    price: product?.price !== undefined && product?.price !== null ? String(product.price) : '',
    stock: product?.stock !== undefined && product?.stock !== null ? String(product.stock) : '',
    dimensions: product?.dimensions || '',
    material: product?.material || '',
    capacity: product?.capacity || '',
    power: product?.power || '',
    isActive: product?.isActive !== false,
  };
}

export default function ProductFormDialog({ open, product, categories, onClose, onSaved }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState(emptyForm);
  const [specs, setSpecs] = useState([{ key: '', value: '' }]);
  const [existingImages, setExistingImages] = useState([]);
  const [removedIds, setRemovedIds] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [fileError, setFileError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setForm(toRows(product));
    setSpecs(specRowsFrom(product));
    setExistingImages(product?.images ? [...product.images] : []);
    setRemovedIds([]);
    setNewFiles([]);
    setFileError('');
    setError('');
    setSaving(false);
  }, [open, product]);

  if (!open) return null;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const totalImages = existingImages.length - removedIds.length + newFiles.length;

  function addFiles(fileList) {
    const incoming = Array.from(fileList || []);
    const errors = [];
    const accepted = [];
    for (const file of incoming) {
      if (!ACCEPTED.includes(file.type)) errors.push(`${file.name}: only JPG, PNG, or WebP allowed.`);
      else if (file.size > MAX_SIZE) errors.push(`${file.name}: must be under 5 MB.`);
      else accepted.push(file);
    }
    if (totalImages + accepted.length > MAX_IMAGES) {
      errors.push(`Maximum ${MAX_IMAGES} images per product.`);
    } else if (accepted.length > 0) {
      setNewFiles((f) => [...f, ...accepted]);
    }
    setFileError(errors.join(' '));
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function removeExisting(img) {
    const publicId = img.publicId || img.public_id || img._id;
    setRemovedIds((ids) => (publicId && ids.includes(publicId) ? ids : [...ids, publicId].filter(Boolean)));
  }

  function restoreExisting(img) {
    const publicId = img.publicId || img.public_id || img._id;
    setRemovedIds((ids) => ids.filter((id) => id !== publicId));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return setError('Product name is required.');
    if (!form.itemCode.trim()) return setError('Item code is required.');
    if (!form.category) return setError('Choose a category.');
    if (form.price === '' || Number(form.price) < 0) return setError('Enter a valid price.');
    if (form.stock === '' || Number(form.stock) < 0) return setError('Enter a valid stock quantity.');

    const cleanedSpecs = specs
      .map((s) => ({ key: s.key.trim(), value: s.value.trim() }))
      .filter((s) => s.key && s.value);
    for (const s of cleanedSpecs) {
      if (/^[0-9a-fA-F]{24}$/.test(s.key)) {
        return setError('Specification names look invalid. Use readable labels like "Finish".');
      }
    }

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('itemCode', form.itemCode.trim());
    fd.append('category', form.category);
    fd.append('description', form.description.trim());
    fd.append('price', form.price);
    fd.append('stock', form.stock);
    if (form.dimensions.trim()) fd.append('dimensions', form.dimensions.trim());
    if (form.material.trim()) fd.append('material', form.material.trim());
    if (form.capacity.trim()) fd.append('capacity', form.capacity.trim());
    if (form.power.trim()) fd.append('power', form.power.trim());
    fd.append('isActive', String(form.isActive));
    fd.append('specifications', JSON.stringify(cleanedSpecs));

    if (isEdit && removedIds.length > 0) fd.append('removeImages', JSON.stringify(removedIds));
    newFiles.forEach((file) => fd.append('images', file));

    setSaving(true);
    setError('');
    try {
      if (isEdit) await updateProduct(product._id, fd);
      else await createProduct(fd);
      onSaved();
    } catch (err) {
      setError(err.message || 'Could not save the product.');
      setSaving(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-label={isEdit ? 'Edit product' : 'Add product'}>
      <div className="fixed inset-0 bg-slate-900/50" onClick={saving ? undefined : onClose} />
      <div className="relative mx-auto my-6 w-full max-w-2xl rounded-xl bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-xl border-b border-slate-100 bg-white px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{isEdit ? 'Edit product' : 'Add product'}</h2>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Close" className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="p-name" className="mb-1 block text-sm font-medium text-slate-700">Name *</label>
              <input id="p-name" className={inputClass} value={form.name} onChange={set('name')} disabled={saving} placeholder="e.g. Two Burner Range" />
            </div>
            <div>
              <label htmlFor="p-code" className="mb-1 block text-sm font-medium text-slate-700">Item code *</label>
              <input id="p-code" className={inputClass} value={form.itemCode} onChange={set('itemCode')} disabled={saving} placeholder="e.g. CT-RNG-002" />
            </div>
            <div>
              <label htmlFor="p-cat" className="mb-1 block text-sm font-medium text-slate-700">Category *</label>
              <select id="p-cat" className={inputClass} value={form.category} onChange={set('category')} disabled={saving}>
                <option value="">Choose a category</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="p-desc" className="mb-1 block text-sm font-medium text-slate-700">Description</label>
              <textarea id="p-desc" rows={3} className={inputClass} value={form.description} onChange={set('description')} disabled={saving} placeholder="Short selling description for the storefront" />
            </div>
            <div>
              <label htmlFor="p-price" className="mb-1 block text-sm font-medium text-slate-700">Price (INR) *</label>
              <input id="p-price" type="number" min="0" step="0.01" className={inputClass} value={form.price} onChange={set('price')} disabled={saving} placeholder="0" />
            </div>
            <div>
              <label htmlFor="p-stock" className="mb-1 block text-sm font-medium text-slate-700">Stock *</label>
              <input id="p-stock" type="number" min="0" step="1" className={inputClass} value={form.stock} onChange={set('stock')} disabled={saving} placeholder="0" />
            </div>
            <div>
              <label htmlFor="p-dim" className="mb-1 block text-sm font-medium text-slate-700">Dimensions</label>
              <input id="p-dim" className={inputClass} value={form.dimensions} onChange={set('dimensions')} disabled={saving} placeholder='e.g. 600 × 450 × 900 mm' />
            </div>
            <div>
              <label htmlFor="p-mat" className="mb-1 block text-sm font-medium text-slate-700">Material</label>
              <input id="p-mat" className={inputClass} value={form.material} onChange={set('material')} disabled={saving} placeholder="e.g. Stainless steel 304" />
            </div>
            <div>
              <label htmlFor="p-cap" className="mb-1 block text-sm font-medium text-slate-700">Capacity</label>
              <input id="p-cap" className={inputClass} value={form.capacity} onChange={set('capacity')} disabled={saving} placeholder="e.g. 2 × 5 L" />
            </div>
            <div>
              <label htmlFor="p-pow" className="mb-1 block text-sm font-medium text-slate-700">Power</label>
              <input id="p-pow" className={inputClass} value={form.power} onChange={set('power')} disabled={saving} placeholder="e.g. 4.5 kW" />
            </div>
            <label className="flex items-center gap-2.5 sm:col-span-2">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-300"
                checked={form.isActive}
                disabled={saving}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              />
              <span className="text-sm font-medium text-slate-700">Active — visible in the storefront</span>
            </label>
          </div>

          <fieldset className="mt-5">
            <legend className="text-sm font-semibold text-slate-900">Specifications</legend>
            <div className="mt-2 space-y-2">
              {specs.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    className={`${inputClass} w-1/3`}
                    placeholder="Label (e.g. Finish)"
                    aria-label={`Specification ${i + 1} label`}
                    value={s.key}
                    disabled={saving}
                    onChange={(e) => setSpecs((rows) => rows.map((r, ri) => (ri === i ? { ...r, key: e.target.value } : r)))}
                  />
                  <input
                    className={inputClass}
                    placeholder="Value (e.g. Brushed stainless steel)"
                    aria-label={`Specification ${i + 1} value`}
                    value={s.value}
                    disabled={saving}
                    onChange={(e) => setSpecs((rows) => rows.map((r, ri) => (ri === i ? { ...r, value: e.target.value } : r)))}
                  />
                  <button
                    type="button"
                    aria-label={`Remove specification ${i + 1}`}
                    disabled={saving}
                    className="shrink-0 rounded-lg border border-slate-300 px-2.5 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
                    onClick={() => setSpecs((rows) => (rows.length === 1 ? [{ key: '', value: '' }] : rows.filter((_, ri) => ri !== i)))}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSpecs((rows) => [...rows, { key: '', value: '' }])}
              disabled={saving}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700 disabled:opacity-50"
            >
              <Plus size={14} /> Add specification
            </button>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="text-sm font-semibold text-slate-900">
              Photos <span className="font-normal text-slate-500">({totalImages}/{MAX_IMAGES})</span>
            </legend>
            {fileError ? <p className="mt-2 rounded-lg bg-danger-50 px-3 py-2 text-xs text-danger-700" role="alert">{fileError}</p> : null}
            <div className="mt-2 flex flex-wrap gap-3">
              {existingImages
                .filter((img) => !removedIds.includes(img.publicId || img.public_id || img._id))
                .map((img) => (
                  <div key={img.publicId || img.public_id || img._id || img.url} className="group relative">
                    <img src={img.url} alt="" className="h-20 w-20 rounded-lg border border-slate-200 object-cover" />
                    <button
                      type="button"
                      aria-label="Mark photo for removal"
                      disabled={saving}
                      onClick={() => removeExisting(img)}
                      className="absolute -right-1.5 -top-1.5 rounded-full bg-danger-600 p-1 text-white shadow hover:bg-danger-700 disabled:opacity-50"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              {existingImages
                .filter((img) => removedIds.includes(img.publicId || img.public_id || img._id))
                .map((img) => (
                  <div key={img.publicId || img.public_id || img._id || img.url} className="relative opacity-40">
                    <img src={img.url} alt="" className="h-20 w-20 rounded-lg border border-dashed border-danger-300 object-cover grayscale" />
                    <button
                      type="button"
                      aria-label="Keep this photo"
                      disabled={saving}
                      onClick={() => restoreExisting(img)}
                      className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-danger-700"
                    >
                      Undo
                    </button>
                  </div>
                ))}
              {newFiles.map((file, i) => (
                <div key={`${file.name}-${i}`} className="relative">
                  <img src={URL.createObjectURL(file)} alt="" className="h-20 w-20 rounded-lg border-2 border-dashed border-brand-400 object-cover" />
                  <span className="absolute bottom-0 left-0 right-0 rounded-b-lg bg-brand-950/70 px-1 py-0.5 text-center text-[9px] font-medium text-white">New</span>
                  <button
                    type="button"
                    aria-label={`Remove new photo ${i + 1}`}
                    disabled={saving}
                    onClick={() => setNewFiles((files) => files.filter((_, fi) => fi !== i))}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-danger-600 p-1 text-white shadow hover:bg-danger-700 disabled:opacity-50"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {totalImages < MAX_IMAGES ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={saving}
                  className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 text-slate-400 hover:border-brand-400 hover:text-brand-500 disabled:opacity-50"
                >
                  <ImagePlus size={20} />
                  <span className="text-[10px] font-medium">Add photo</span>
                </button>
              ) : null}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
            <p className="mt-2 text-xs text-slate-400">JPG, PNG, or WebP up to 5 MB each. Removals of saved photos apply only when you save.</p>
          </fieldset>

          {error ? (
            <p className="mt-4 rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700" role="alert">{error}</p>
          ) : null}

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : null}
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
