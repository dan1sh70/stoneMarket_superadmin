import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Megaphone,
  Upload,
  Save,
  Trash2,
  Calendar,
  Layers,
  Link as LinkIcon
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { useToast } from '../components/Toast';

export const AdvertisementBannerFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id && id !== 'new');
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    image: '',
    mobile_image: '',
    button_text: 'Explore Now',
    button_url: '',
    target_type: 'none',
    target_id: '',
    sort_order: 0,
    status: 'active',
    start_date: '',
    end_date: '',
    priority: 1
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (isEdit && id) {
        try {
          const bannersRes = await superAdminService.getHomeBanners();
          const list = Array.isArray(bannersRes) ? bannersRes : bannersRes?.data || [];
          const item = list.find((b: any) => b._id === id);

          if (item) {
            setFormData({
              title: item.title || '',
              subtitle: item.subtitle || '',
              description: item.description || '',
              image: item.image || '',
              mobile_image: item.mobile_image || '',
              button_text: item.button_text || 'Explore Now',
              button_url: item.button_url || '',
              target_type: item.target_type || 'none',
              target_id: item.target_id || '',
              sort_order: item.sort_order || 0,
              status: item.status || 'active',
              start_date: item.start_date ? item.start_date.split('T')[0] : '',
              end_date: item.end_date ? item.end_date.split('T')[0] : '',
              priority: item.priority || 1
            });
            setPreviewImage(item.image);
          } else {
            toast.error('Banner not found');
            navigate('/advertisements');
          }
        } catch (err: any) {
          toast.error('Failed to load banner details');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchData();
  }, [id, isEdit]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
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
      toast.error('Banner title is required');
      return;
    }
    if (!formData.image.trim()) {
      toast.error('Banner image file is required');
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await superAdminService.updateHomeBanner(id, formData);
        toast.success('Ad banner updated successfully');
      } else {
        await superAdminService.createHomeBanner(formData);
        toast.success('Ad banner created successfully');
      }
      navigate('/advertisements');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to save banner');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-surface-border p-12 text-center text-xs text-text-secondary">
        Loading banner editor...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            to="/advertisements"
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-text-primary tracking-tight">
              {isEdit ? `Edit Banner: ${formData.title}` : 'New Home Banner Ad'}
            </h1>
            <p className="text-xs text-text-secondary mt-0.5">
              Create or edit hero banners and promotional campaigns displayed on the mobile app home screen.
            </p>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center space-x-1.5 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Banner'}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Banner Media Card */}
        <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-bold text-text-primary pb-3 border-b border-surface-border flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-primary" />
            <span>Banner Artwork & Image Upload</span>
          </h2>

          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5">
              Banner Image <span className="text-rose-500">*</span>
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-primary rounded-2xl p-6 text-center cursor-pointer bg-slate-50/70 hover:bg-slate-100/50 transition-all flex flex-col items-center justify-center relative overflow-hidden group min-h-[180px]"
            >
              {previewImage ? (
                <div className="relative w-full h-52 rounded-xl overflow-hidden">
                  <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-semibold transition-opacity">
                    Click to replace banner image
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-text-primary">Click to select banner graphic from computer</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Recommended: 1920x600 px (PNG, JPG, WebP)</p>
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">
                Campaign Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Mega Granite Block Auction"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Subtitle / Callout</label>
              <input
                type="text"
                placeholder="e.g. Up to 40% off wholesale quarry lots"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">Description</label>
            <textarea
              rows={3}
              placeholder="Detailed promotional text or campaign notes..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
            />
          </div>
        </div>

        {/* CTA & Link Actions Card */}
        <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-bold text-text-primary pb-3 border-b border-surface-border flex items-center gap-2">
            <LinkIcon className="w-4 h-4 text-primary" />
            <span>Call to Action & Destination</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Button Text</label>
              <input
                type="text"
                placeholder="e.g. Explore Now, Book Lots"
                value={formData.button_text}
                onChange={(e) => setFormData({ ...formData, button_text: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Action Destination Type</label>
              <select
                value={formData.target_type}
                onChange={(e) => setFormData({ ...formData, target_type: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
              >
                <option value="none">No Action (Informational Only)</option>
                <option value="category">Open Product Category</option>
                <option value="service">Open Support Service</option>
                <option value="external">External Web URL</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Button / Destination URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={formData.button_url}
                onChange={(e) => setFormData({ ...formData, button_url: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Display Sort Order</label>
              <input
                type="number"
                value={formData.sort_order}
                onChange={(e) => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Start Date</label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">End Date</label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Publication Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
              >
                <option value="active">Active (Live in App)</option>
                <option value="inactive">Inactive (Turned Off)</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <Link
            to="/advertisements"
            className="px-5 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-semibold shadow-sm transition-all disabled:opacity-50 flex items-center space-x-1.5"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? 'Saving...' : isEdit ? 'Update Banner Ad' : 'Publish Banner'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
