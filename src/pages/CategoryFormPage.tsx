import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Tag,
  Upload,
  Save,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Image as ImageIcon
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { useToast } from '../components/Toast';

type CategoryType = 'mining' | 'manufacturer' | 'showroom' | 'trader' | 'service' | 'main';

const CATEGORY_TYPE_META: Record<CategoryType, { label: string; desc: string }> = {
  mining: {
    label: 'Mining Category',
    desc: 'Quarries, raw block extraction, rough cuts, and mineral mines'
  },
  manufacturer: {
    label: 'Manufacturer Category',
    desc: 'Processing factories, gangsaw units, slab cutters, and calibrated tiles'
  },
  showroom: {
    label: 'Showroom Product Type',
    desc: 'Galleries, retail outlets, countertops, and finished stone displays'
  },
  trader: {
    label: 'Trader Category',
    desc: 'Wholesale merchants, commercial stone suppliers, and import-export dealers'
  },
  service: {
    label: 'Service Category',
    desc: 'Contract cutting, stone polishing, crane logistics, and maintenance'
  },
  main: {
    label: 'Platform Main Category',
    desc: 'Top-level directory classifications'
  }
};

export const CategoryFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(id && id !== 'new');
  const navigate = useNavigate();
  const toast = useToast();

  const initialType = (searchParams.get('type') as CategoryType) || 'mining';
  const [categoryType, setCategoryType] = useState<CategoryType>(initialType);

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
    sort_order: 0,
    status: 'active'
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchCategory = async () => {
      if (isEdit && id) {
        try {
          setLoading(true);
          const data = await superAdminService.getCategoryById(id, { type: categoryType });
          if (data) {
            setFormData({
              name: data.name || '',
              slug: data.slug || '',
              description: data.description || '',
              image: data.image || '',
              sort_order: data.sort_order ?? 0,
              status: data.status || 'active'
            });
            if (data.image) {
              setPreviewImage(data.image);
            }
          }
        } catch (err: any) {
          toast.error(err?.response?.data?.message || 'Failed to load category details');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchCategory();
  }, [id, isEdit, categoryType]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    if (!isEdit) {
      const autoSlug = newName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setFormData((prev) => ({ ...prev, name: newName, slug: autoSlug }));
    } else {
      setFormData((prev) => ({ ...prev, name: newName }));
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.warning('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.warning('Image exceeds 20MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setPreviewImage(base64);
      setFormData((prev) => ({ ...prev, image: base64 }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.warning('Category name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        description: formData.description.trim(),
        image: formData.image,
        sort_order: Number(formData.sort_order) || 0,
        status: formData.status,
        type: categoryType
      };

      if (isEdit && id) {
        await superAdminService.updateCategory(id, payload);
        toast.success(`${CATEGORY_TYPE_META[categoryType].label} updated successfully!`);
      } else {
        await superAdminService.createCategory(payload);
        toast.success(`New ${CATEGORY_TYPE_META[categoryType].label} created successfully!`);
      }

      navigate(`/categories?tab=${categoryType}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-text-secondary font-medium">Loading category...</p>
      </div>
    );
  }

  const meta = CATEGORY_TYPE_META[categoryType] || CATEGORY_TYPE_META.mining;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            to={`/categories?tab=${categoryType}`}
            className="p-2 border border-surface-border bg-white rounded-xl text-slate-600 hover:text-primary hover:border-primary transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-primary">
                {meta.label}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-text-secondary font-medium">{meta.desc}</span>
            </div>
            <h1 className="text-xl font-bold text-text-primary tracking-tight mt-0.5">
              {isEdit ? `Edit: ${formData.name || 'Category'}` : `Create New ${meta.label}`}
            </h1>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="px-5 py-2 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow-sm transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{submitting ? 'Saving...' : isEdit ? 'Update Category' : 'Create Category'}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Target Selector (only when creating) */}
        {!isEdit && (
          <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-sm">
            <label className="block text-xs font-bold text-text-primary mb-2">
              Category Segment (Used during product uploads)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['mining', 'manufacturer', 'showroom', 'trader'] as CategoryType[]).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setCategoryType(t)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    categoryType === t
                      ? 'border-primary bg-primary/5 text-primary font-bold shadow-sm ring-1 ring-primary'
                      : 'border-surface-border hover:bg-slate-50 text-slate-600 font-medium'
                  }`}
                >
                  <p className="text-xs capitalize">{t}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-normal">
                    {t === 'mining' && 'Quarry & raw blocks'}
                    {t === 'manufacturer' && 'Factory & processing'}
                    {t === 'showroom' && 'Galleries & retail'}
                    {t === 'trader' && 'Wholesale & export'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Primary Details Card */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-sm space-y-5">
          <h2 className="text-sm font-bold text-text-primary flex items-center space-x-2 border-b border-surface-border pb-3">
            <Tag className="w-4 h-4 text-primary" />
            <span>Category Information</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Category Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={handleNameChange}
                placeholder="e.g. Granite Quarrying & Blocks"
                className="w-full text-xs bg-slate-50 border border-surface-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white transition-all font-medium"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                This exact name will appear in the vendor product upload category dropdown.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                URL Slug (System Identifier) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                placeholder="e.g. granite-quarrying-blocks"
                className="w-full text-xs bg-slate-50 border border-surface-border rounded-xl px-3.5 py-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white transition-all"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Unique identifier used for API routing, filters, and mobile lookups.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Provide a comprehensive description of the stones, blocks, or processes categorized here..."
              className="w-full text-xs bg-slate-50 border border-surface-border rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">Sort Order / Priority</label>
              <input
                type="number"
                min={0}
                value={formData.sort_order}
                onChange={(e) => setFormData((prev) => ({ ...prev, sort_order: Number(e.target.value) || 0 }))}
                className="w-full text-xs bg-slate-50 border border-surface-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white"
              />
              <p className="text-[10px] text-slate-400 mt-1">Lower numbers appear first (e.g. 1, 2, 3).</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
                className="w-full text-xs bg-slate-50 border border-surface-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white"
              >
                <option value="active">Active (Visible in Product Upload & App)</option>
                <option value="inactive">Inactive (Hidden)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Local Image Upload Card */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-text-primary flex items-center space-x-2 border-b border-surface-border pb-3">
            <ImageIcon className="w-4 h-4 text-primary" />
            <span>Category Image (Local File Upload)</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageFileChange}
                accept="image/*"
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-primary rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-primary/5 flex flex-col items-center justify-center space-y-2"
              >
                <div className="p-3 bg-white rounded-full shadow-sm text-primary border border-slate-200">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-text-primary">Click to select an image from your computer</p>
                  <p className="text-[10px] text-text-secondary mt-0.5">
                    Supports high-resolution PNG, JPG, WEBP. Auto-uploaded to Cloudflare R2 on save.
                  </p>
                </div>
              </div>
            </div>

            {/* Preview Box */}
            <div className="flex flex-col items-center justify-center">
              <span className="text-[11px] font-semibold text-text-secondary mb-2">Category Thumbnail</span>
              <div className="w-36 h-28 rounded-xl border border-surface-border bg-slate-100 overflow-hidden flex items-center justify-center relative shadow-sm">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-2 text-slate-400">
                    <ImageIcon className="w-6 h-6 mx-auto mb-1 opacity-50" />
                    <span className="text-[10px]">No image selected</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <Link
            to={`/categories?tab=${categoryType}`}
            className="px-5 py-2.5 border border-surface-border rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? 'Saving...' : isEdit ? 'Update Category' : 'Create Category'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
