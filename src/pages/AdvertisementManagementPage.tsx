import React, { useState, useEffect, useRef } from 'react';
import {
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  Calendar,
  Clock,
  ExternalLink,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Upload,
  Image as ImageIcon,
  Sliders,
  TrendingUp,
  AlertCircle,
  Eye,
  Layers,
  Sparkles
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';

interface HomeBannerItem {
  _id: string;
  title: string;
  subtitle?: string;
  description?: string;
  image: string;
  mobile_image?: string;
  button_text?: string;
  button_url?: string;
  target_type: 'category' | 'service' | 'product' | 'external' | 'none';
  target_id?: string;
  sort_order: number;
  status: 'active' | 'inactive' | 'scheduled';
  start_date?: string;
  end_date?: string;
  priority?: number;
  impressions_count?: number;
  clicks_count?: number;
  createdAt: string;
}

export const AdvertisementManagementPage: React.FC = () => {
  const [banners, setBanners] = useState<HomeBannerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<HomeBannerItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    image: '',
    mobile_image: '',
    button_text: 'Explore Now',
    button_url: '',
    target_type: 'none',
    sort_order: 1,
    status: 'active',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 1
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadBanners = async () => {
    setIsLoading(true);
    try {
      const data = await superAdminService.getHomeBanners({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: search || undefined
      });
      const list = Array.isArray(data) ? data : data?.data || [];
      setBanners(list);
    } catch (err: any) {
      console.error('Failed to load advertisements & banners', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadBanners();
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      subtitle: '',
      description: '',
      image: '',
      mobile_image: '',
      button_text: 'Explore Now',
      button_url: '',
      target_type: 'none',
      sort_order: banners.length + 1,
      status: 'active',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: 1
    });
    setPreviewImage(null);
    setFeedback(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: HomeBannerItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      subtitle: item.subtitle || '',
      description: item.description || '',
      image: item.image,
      mobile_image: item.mobile_image || '',
      button_text: item.button_text || 'Explore Now',
      button_url: item.button_url || '',
      target_type: item.target_type || 'none',
      sort_order: item.sort_order || 0,
      status: item.status || 'active',
      start_date: item.start_date ? item.start_date.split('T')[0] : '',
      end_date: item.end_date ? item.end_date.split('T')[0] : '',
      priority: item.priority || 0
    });
    setPreviewImage(item.image);
    setFeedback(null);
    setIsModalOpen(true);
  };

  // Upload image from file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file');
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
    if (!formData.title.trim()) {
      setFeedback({ type: 'error', message: 'Ad banner title is required.' });
      return;
    }
    if (!formData.image.trim()) {
      setFeedback({ type: 'error', message: 'Please upload or provide an image for the ad banner.' });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      if (editingItem) {
        await superAdminService.updateHomeBanner(editingItem._id, formData);
        setFeedback({ type: 'success', message: 'Ad banner updated successfully!' });
      } else {
        await superAdminService.createHomeBanner(formData);
        setFeedback({ type: 'success', message: 'Ad banner published successfully!' });
      }

      await loadBanners();
      setTimeout(() => {
        setIsModalOpen(false);
      }, 1000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to save ad banner'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Instant ON / OFF switch
  const handleToggleStatus = async (item: HomeBannerItem) => {
    const nextStatus = item.status === 'active' ? 'inactive' : 'active';
    try {
      await superAdminService.toggleHomeBannerStatus(item._id, nextStatus);
      setBanners((prev) =>
        prev.map((b) => (b._id === item._id ? { ...b, status: nextStatus } : b))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to toggle ad status');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete ad banner "${title}"?`)) {
      return;
    }
    try {
      await superAdminService.deleteHomeBanner(id);
      setBanners((prev) => prev.filter((b) => b._id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete banner');
    }
  };

  // Helper to determine if an ad is currently in runtime or expired
  const getDurationStatus = (item: HomeBannerItem) => {
    const now = new Date();
    if (item.start_date && new Date(item.start_date) > now) {
      return { label: 'Upcoming Scheduled', color: 'text-blue-600 bg-blue-50 border-blue-200' };
    }
    if (item.end_date && new Date(item.end_date) < now) {
      return { label: 'Expired Duration', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    }
    return { label: 'Live In Runtime', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text-primary tracking-tight">
                Home Page Ads & Banners Management
              </h1>
              <p className="text-xs text-text-secondary mt-0.5">
                Upload and manage promotional hero sliders, set campaign duration, and toggle ad runtime ON/OFF instantly.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadBanners}
            className="p-2.5 border border-surface-border bg-white rounded-xl text-slate-600 hover:text-primary transition-all text-xs font-semibold flex items-center space-x-1"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Home Ad Banner</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-surface-border p-4 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search banners by title, subtitle, or link..."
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
            <option value="active">Active (Turned ON)</option>
            <option value="inactive">Inactive (Turned OFF)</option>
          </select>
        </div>
      </div>

      {/* Banners List */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-surface-border p-12 text-center text-text-secondary text-xs">
          Loading home ads and promotional banners...
        </div>
      ) : banners.length === 0 ? (
        <div className="bg-white rounded-2xl border border-surface-border p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
            <Megaphone className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-text-primary">No Home Ad Banners Found</h3>
          <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
            Upload promotional hero slides with start & end dates to display on the Stone Market India home screen.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl"
          >
            Create First Ad Banner
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {banners.map((b) => {
            const durationInfo = getDurationStatus(b);
            const isSwitchOn = b.status === 'active';

            return (
              <div
                key={b._id}
                className="bg-white rounded-2xl border border-surface-border shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow group"
              >
                {/* Banner Image Preview */}
                <div className="h-44 bg-slate-100 relative overflow-hidden">
                  <img
                    src={b.image}
                    alt={b.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Power ON / OFF Pill */}
                  <div className="absolute top-2.5 left-2.5">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-md flex items-center space-x-1 ${
                        isSwitchOn
                          ? 'bg-emerald-600/90 text-white'
                          : 'bg-rose-600/90 text-white'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isSwitchOn ? 'bg-emerald-200 animate-pulse' : 'bg-rose-200'}`} />
                      <span>{isSwitchOn ? 'AD ON' : 'AD OFF'}</span>
                    </span>
                  </div>

                  {/* Priority / Order */}
                  <div className="absolute top-2.5 right-2.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/60 text-white backdrop-blur-sm">
                      Sort #{b.sort_order}
                    </span>
                  </div>

                  {/* Target link indicator */}
                  {b.button_text && (
                    <div className="absolute bottom-2.5 left-2.5">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/90 text-slate-800 backdrop-blur-sm">
                        CTA: {b.button_text}
                      </span>
                    </div>
                  )}
                </div>

                {/* Banner Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-text-primary line-clamp-1">{b.title}</h3>
                    {b.subtitle && (
                      <p className="text-xs font-semibold text-primary mt-0.5 line-clamp-1">
                        {b.subtitle}
                      </p>
                    )}
                    {b.description && (
                      <p className="text-xs text-text-secondary mt-1 line-clamp-2 leading-relaxed">
                        {b.description}
                      </p>
                    )}
                  </div>

                  {/* Campaign Duration Card */}
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-500 flex items-center space-x-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>Campaign Duration:</span>
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${durationInfo.color}`}>
                        {durationInfo.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-700 font-mono">
                      <span>{b.start_date ? new Date(b.start_date).toLocaleDateString() : 'Immediate'}</span>
                      <span className="text-slate-400">→</span>
                      <span>{b.end_date ? new Date(b.end_date).toLocaleDateString() : 'Indefinite'}</span>
                    </div>
                  </div>

                  {/* Fast ON/OFF Switch & Actions */}
                  <div className="pt-2 border-t border-surface-border flex items-center justify-between">
                    {/* Toggle Switch */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleToggleStatus(b)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          isSwitchOn ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            isSwitchOn ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <span className="text-[11px] font-bold text-slate-700">
                        {isSwitchOn ? 'Turn Off' : 'Turn On'}
                      </span>
                    </div>

                    {/* Edit & Delete Buttons */}
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => openEditModal(b)}
                        title="Edit Banner & Dates"
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(b._id, b.title)}
                        title="Delete Banner"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload / Edit Ad Banner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl border border-surface-border w-full max-w-xl shadow-2xl my-auto overflow-hidden">
            <div className="p-5 border-b border-surface-border flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-text-primary">
                  {editingItem ? 'Edit Home Ad Banner' : 'Upload New Home Ad Banner'}
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Configure slider graphics, call-to-action buttons, and scheduled run duration.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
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

              {/* Banner Image Upload Area */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">
                  Banner Graphic (Desktop & Tablet) <span className="text-rose-500">*</span>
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
                        Click to choose different image
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-bold text-text-primary">
                        Click to upload Banner Graphic
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Recommended size: 1200x450 (JPG, PNG, WEBP)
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

                {/* Direct URL input */}
                <div className="mt-2 flex items-center space-x-2">
                  <span className="text-[11px] text-slate-400 shrink-0">Or Image URL:</span>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.image.startsWith('data:') ? '' : formData.image}
                    onChange={(e) => {
                      setFormData({ ...formData, image: e.target.value });
                      setPreviewImage(e.target.value || null);
                    }}
                    className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">
                    Banner Headline <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Direct From Verified Jalore Mines"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">Sub-headline</label>
                  <input
                    type="text"
                    placeholder="e.g., Premium Granite & Mining Blocks"
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">Description / Tagline</label>
                <textarea
                  rows={2}
                  placeholder="Short promotional hook displayed on the banner slider..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                />
              </div>

              {/* Duration: Start Date & End Date */}
              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 space-y-2">
                <span className="text-xs font-bold text-primary flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Campaign Duration (Start & End Dates)</span>
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">End Date</label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Call to Action & Target Link */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">Button Text</label>
                  <input
                    type="text"
                    placeholder="e.g. Explore Now, View Quarry"
                    value={formData.button_text}
                    onChange={(e) => setFormData({ ...formData, button_text: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">Target Link / URL</label>
                  <input
                    type="text"
                    placeholder="e.g. /businesses, /catalogue, https://..."
                    value={formData.button_url}
                    onChange={(e) => setFormData({ ...formData, button_url: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>
              </div>

              {/* Ad Controls: Status & Sort Order */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">Ad State (Turn On / Off)</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-primary"
                  >
                    <option value="active">Active (Turned ON — Showing in App)</option>
                    <option value="inactive">Inactive (Turned OFF — Paused)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">Slide Order</label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>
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
                  {isSubmitting ? 'Saving...' : editingItem ? 'Update Ad Banner' : 'Publish Ad Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
