import React, { useState, useEffect, useRef } from 'react';
import {
  Palette,
  Plus,
  Search,
  RefreshCw,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Upload,
  Image as ImageIcon,
  MapPin,
  Tag,
  AlertCircle,
  Eye,
  Sliders,
  Sparkles
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { Pagination } from '../components/Pagination';

interface GalleryColorItem {
  _id: string;
  name: string;
  image: string;
  color_group?: string;
  origin?: string;
  description?: string;
  status: 'active' | 'inactive';
  sort_order: number;
  createdAt: string;
}

export const GalleryColorsPage: React.FC = () => {
  const [colors, setColors] = useState<GalleryColorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryColorItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    color_group: 'Black',
    origin: 'Rajasthan, India',
    description: '',
    image: '',
    sort_order: 0,
    status: 'active'
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadColors = async () => {
    try {
      setLoading(true);
      const res = await superAdminService.getGalleryColors({
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      const list = Array.isArray(res) ? res : res?.data || [];
      setColors(list);
    } catch (err: any) {
      console.error('Failed to load gallery colors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadColors();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadColors();
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      color_group: 'Black',
      origin: 'Rajasthan, India',
      description: '',
      image: '',
      sort_order: colors.length + 1,
      status: 'active'
    });
    setPreviewImage(null);
    setFeedback(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: GalleryColorItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      color_group: item.color_group || 'General',
      origin: item.origin || 'India',
      description: item.description || '',
      image: item.image,
      sort_order: item.sort_order || 0,
      status: item.status || 'active'
    });
    setPreviewImage(item.image);
    setFeedback(null);
    setIsModalOpen(true);
  };

  // Handle local image file selection and read as base64 data URL
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPG, PNG, WEBP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setFormData((prev) => ({ ...prev, image: result }));
      setPreviewImage(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFeedback({ type: 'error', message: 'Stone color name is required.' });
      return;
    }
    if (!formData.image.trim()) {
      setFeedback({ type: 'error', message: 'Please upload or provide an image for this stone color.' });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      if (editingItem) {
        await superAdminService.updateGalleryColor(editingItem._id, formData);
        setFeedback({ type: 'success', message: 'Stone color updated successfully!' });
      } else {
        await superAdminService.createGalleryColor(formData);
        setFeedback({ type: 'success', message: 'Stone color added to gallery successfully!' });
      }

      await loadColors();
      setTimeout(() => {
        setIsModalOpen(false);
      }, 1000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to save stone color'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (item: GalleryColorItem) => {
    const nextStatus = item.status === 'active' ? 'inactive' : 'active';
    try {
      await superAdminService.toggleGalleryColorStatus(item._id, nextStatus);
      setColors((prev) =>
        prev.map((c) => (c._id === item._id ? { ...c, status: nextStatus } : c))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the gallery?`)) {
      return;
    }
    try {
      await superAdminService.deleteGalleryColor(id);
      setColors((prev) => prev.filter((c) => c._id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete stone color');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text-primary tracking-tight">
                Stone Gallery Colors Management
              </h1>
              <p className="text-xs text-text-secondary mt-0.5">
                Upload and manage natural granite, marble, and stone color varieties displayed in the public gallery and visual matching AI.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadColors}
            className="p-2.5 border border-surface-border bg-white rounded-xl text-slate-600 hover:text-primary transition-all text-xs font-semibold flex items-center space-x-1"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Stone Color</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-surface-border p-4 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by color name, origin, or shade group..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white transition-all"
          />
        </form>

        <div className="flex items-center space-x-2.5 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active (Visible)</option>
            <option value="inactive">Inactive (Hidden)</option>
          </select>
        </div>
      </div>

      {/* Stone Colors Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-surface-border p-12 text-center text-text-secondary text-xs">
          Loading stone gallery colors...
        </div>
      ) : colors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-surface-border p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
            <Palette className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-text-primary">No Stone Colors in Gallery</h3>
          <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
            Upload stone texture images from your gallery to populate the catalog and the mobile home screen.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl"
          >
            Upload First Stone Color
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {colors
              .slice((currentPage - 1) * pageSize, currentPage * pageSize)
              .map((c) => (
            <div
              key={c._id}
              className="bg-white rounded-2xl border border-surface-border shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow group"
            >
              {/* Image Preview Container */}
              <div className="h-44 bg-slate-100 relative overflow-hidden">
                <img
                  src={c.image}
                  alt={c.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Status Badge */}
                <div className="absolute top-2.5 left-2.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-md ${
                      c.status === 'active'
                        ? 'bg-emerald-600/90 text-white'
                        : 'bg-slate-700/90 text-white'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>

                {/* Color Group Pill */}
                {c.color_group && (
                  <div className="absolute bottom-2.5 left-2.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/60 text-white backdrop-blur-sm">
                      {c.color_group}
                    </span>
                  </div>
                )}
              </div>

              {/* Card Details */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-text-primary line-clamp-1">{c.name}</h3>
                  <div className="flex items-center space-x-1 text-[11px] text-slate-500 mt-1">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="line-clamp-1">{c.origin || 'India'}</span>
                  </div>
                  {c.description && (
                    <p className="text-xs text-text-secondary mt-1.5 line-clamp-2 leading-relaxed">
                      {c.description}
                    </p>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="mt-4 pt-3 border-t border-surface-border flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-400">Order: #{c.sort_order}</span>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleToggleStatus(c)}
                      title={c.status === 'active' ? 'Deactivate (Hide)' : 'Activate (Show)'}
                      className={`p-1.5 rounded-lg transition-colors ${
                        c.status === 'active'
                          ? 'text-emerald-600 hover:bg-emerald-50'
                          : 'text-amber-600 hover:bg-amber-50'
                      }`}
                    >
                      {c.status === 'active' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      onClick={() => openEditModal(c)}
                      title="Edit Stone Color"
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleDelete(c._id, c.name)}
                      title="Delete Stone Color"
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-sm">
          <Pagination
            currentPage={currentPage}
            totalItems={colors.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[8, 12, 24, 48]}
            itemLabel="stone colors"
          />
        </div>
      </>
    )}

      {/* Upload / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl border border-surface-border w-full max-w-lg shadow-2xl my-auto overflow-hidden">
            <div className="p-5 border-b border-surface-border flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-text-primary">
                  {editingItem ? 'Edit Stone Color' : 'Upload New Stone Color to Gallery'}
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Pick an image from your device gallery or enter a direct image URL.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {feedback && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center space-x-2 ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{feedback.message}</span>
                </div>
              )}

              {/* Image Upload Area */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">
                  Stone Sample Image <span className="text-rose-500">*</span>
                </label>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 hover:border-primary rounded-2xl p-4 text-center cursor-pointer bg-slate-50 hover:bg-slate-100/70 transition-all flex flex-col items-center justify-center relative overflow-hidden group min-h-[140px]"
                >
                  {previewImage ? (
                    <div className="relative w-full h-36 rounded-xl overflow-hidden">
                      <img
                        src={previewImage}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-semibold transition-opacity">
                        Click to change photo
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-bold text-text-primary">
                        Click to choose from your Gallery
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Supports JPG, PNG, WEBP (Max 10MB)
                      </p>
                    </>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                {/* Alternative URL input */}
                <div className="mt-2 flex items-center space-x-2">
                  <span className="text-[11px] text-slate-400 shrink-0">Or URL:</span>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.image.startsWith('data:') ? '' : formData.image}
                    onChange={(e) => {
                      setFormData({ ...formData, image: e.target.value });
                      setPreviewImage(e.target.value || null);
                    }}
                    className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Name & Color Group */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">
                    Stone Variety Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Black Galaxy, Lakha Red"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">Color Group</label>
                  <select
                    value={formData.color_group}
                    onChange={(e) => setFormData({ ...formData, color_group: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
                  >
                    <option value="Black">Black</option>
                    <option value="White">White</option>
                    <option value="Brown">Brown</option>
                    <option value="Red">Red</option>
                    <option value="Grey">Grey</option>
                    <option value="Green">Green</option>
                    <option value="Gold/Yellow">Gold / Yellow</option>
                    <option value="Blue">Blue</option>
                    <option value="Multi-Color">Multi-Color</option>
                  </select>
                </div>
              </div>

              {/* Origin & Sort Order */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">Quarry Origin</label>
                  <input
                    type="text"
                    placeholder="e.g. Chimakurthy, Andhra Pradesh"
                    value={formData.origin}
                    onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">Sort Order / Priority</label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">Description / Key Features</label>
                <textarea
                  rows={2}
                  placeholder="Granular texture, gold specks, typical applications, and hardness..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">Visibility Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
                >
                  <option value="active">Active (Visible in Gallery & App)</option>
                  <option value="inactive">Inactive (Hidden)</option>
                </select>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-surface-border flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl shadow-sm disabled:opacity-60"
                >
                  {isSubmitting ? 'Saving...' : editingItem ? 'Update Color' : 'Add to Gallery'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

