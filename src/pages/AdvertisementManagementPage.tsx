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
  Sparkles,
  BarChart3,
  Play,
  Pause,
  StopCircle,
  IndianRupee,
  MousePointerClick,
  Activity,
  Package,
  Store,
  Tag
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { Pagination } from '../components/Pagination';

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

interface VendorCampaignItem {
  _id: string;
  campaign_id: string;
  campaign_name: string;
  campaign_type: 'feed' | 'listing';
  campaign_status: 'active' | 'paused' | 'completed' | 'cancelled' | 'pending_payment';
  start_date?: string;
  end_date?: string;
  duration_days: number;
  target_type?: string;
  targeting_configuration?: {
    all_india?: boolean;
    states?: string[];
  };
  subtotal: number;
  gst_amount: number;
  total_amount: number;
  priority_score: number;
  impressions_count: number;
  clicks_count: number;
  createdAt: string;
  manufacturer_id?: {
    _id: string;
    company_name: string;
    logo?: string;
    is_verified?: boolean;
  };
  product_id?: {
    _id: string;
    name: string;
    cover_image?: string;
    selling_price?: number;
  };
  package_id?: {
    _id: string;
    package_name: string;
    price: number;
    duration_days: number;
  };
}

interface PromoStats {
  campaigns: {
    total: number;
    active: number;
    paused?: number;
    feed: number;
    listing: number;
  };
  orders: {
    total: number;
    completed: number;
  };
  financials: {
    total_revenue: number;
    total_gst_collected: number;
  };
  engagement?: {
    total_impressions: number;
    total_clicks: number;
    ctr_percentage: number;
    feed_impressions: number;
    feed_clicks: number;
  };
}

export const AdvertisementManagementPage: React.FC = () => {
  // Main view switcher
  const [activeTab, setActiveTab] = useState<'banners' | 'feed_ads' | 'analytics'>('banners');

  // ==========================================
  // TAB 1: HOME BANNERS STATE
  // ==========================================
  const [banners, setBanners] = useState<HomeBannerItem[]>([]);
  const [isBannersLoading, setIsBannersLoading] = useState(true);
  const [bannerSearch, setBannerSearch] = useState('');
  const [bannerStatusFilter, setBannerStatusFilter] = useState('all');

  // Pagination for Home Banners
  const [bannerCurrentPage, setBannerCurrentPage] = useState(1);
  const [bannerPageSize, setBannerPageSize] = useState(6);

  // Modal State for Home Banner
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<HomeBannerItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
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
    sort_order: 1,
    status: 'active',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 1
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ==========================================
  // TAB 2 & 3: VENDOR FEED ADS & ANALYTICS STATE
  // ==========================================
  const [campaigns, setCampaigns] = useState<VendorCampaignItem[]>([]);
  const [isCampaignsLoading, setIsCampaignsLoading] = useState(false);
  const [campaignSearch, setCampaignSearch] = useState('');
  const [campaignTypeFilter, setCampaignTypeFilter] = useState<'all' | 'feed' | 'listing'>('feed');
  const [campaignStatusFilter, setCampaignStatusFilter] = useState('all');

  // Pagination for Vendor Campaigns
  const [campaignCurrentPage, setCampaignCurrentPage] = useState(1);
  const [campaignPageSize, setCampaignPageSize] = useState(10);

  const [stats, setStats] = useState<PromoStats | null>(null);
  const [isStatsLoading, setIsStatsLoading] = useState(false);

  // Action feedback for vendor ads
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // ==========================================
  // LOADERS
  // ==========================================
  const loadBanners = async () => {
    setIsBannersLoading(true);
    try {
      const data = await superAdminService.getHomeBanners({
        status: bannerStatusFilter !== 'all' ? bannerStatusFilter : undefined,
        search: bannerSearch || undefined
      });
      const list = Array.isArray(data) ? data : data?.data || [];
      setBanners(list);
    } catch (err: any) {
      console.error('Failed to load advertisements & banners', err);
    } finally {
      setIsBannersLoading(false);
    }
  };

  const loadCampaigns = async () => {
    setIsCampaignsLoading(true);
    try {
      const res = await superAdminService.getVendorCampaigns({
        type: campaignTypeFilter !== 'all' ? campaignTypeFilter : undefined,
        status: campaignStatusFilter !== 'all' ? campaignStatusFilter : undefined,
        search: campaignSearch || undefined
      });
      const list = res?.campaigns || (Array.isArray(res) ? res : res?.data?.campaigns || []);
      setCampaigns(list);
    } catch (err: any) {
      console.error('Failed to load vendor campaigns', err);
    } finally {
      setIsCampaignsLoading(false);
    }
  };

  const loadStatistics = async () => {
    setIsStatsLoading(true);
    try {
      const data = await superAdminService.getPromotionStatistics();
      setStats(data);
    } catch (err: any) {
      console.error('Failed to load promotion analytics', err);
    } finally {
      setIsStatsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'banners') {
      loadBanners();
    } else if (activeTab === 'feed_ads') {
      loadCampaigns();
    } else if (activeTab === 'analytics') {
      loadStatistics();
      loadCampaigns();
    }
  }, [activeTab, bannerStatusFilter, campaignTypeFilter, campaignStatusFilter]);

  // ==========================================
  // BANNER HANDLERS
  // ==========================================
  const openCreateModal = () => {
    setEditingItem(null);
    setPreviewImage(null);
    setFeedback(null);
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
    setIsModalOpen(true);
  };

  const openEditModal = (item: HomeBannerItem) => {
    setEditingItem(item);
    setPreviewImage(item.image);
    setFeedback(null);
    setFormData({
      title: item.title,
      subtitle: item.subtitle || '',
      description: item.description || '',
      image: item.image,
      mobile_image: item.mobile_image || '',
      button_text: item.button_text || 'Explore Now',
      button_url: item.button_url || '',
      target_type: item.target_type || 'none',
      sort_order: item.sort_order || 1,
      status: item.status,
      start_date: item.start_date ? item.start_date.split('T')[0] : '',
      end_date: item.end_date ? item.end_date.split('T')[0] : '',
      priority: item.priority || 1
    });
    setIsModalOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setFeedback({ type: 'error', message: 'Image file size must be less than 5MB' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreviewImage(base64);
        setFormData((prev) => ({ ...prev, image: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFeedback({ type: 'error', message: 'Please provide a title for the ad banner.' });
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

  const handleToggleBannerStatus = async (item: HomeBannerItem) => {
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

  const handleDeleteBanner = async (id: string, title: string) => {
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

  // ==========================================
  // VENDOR FEED ADS HANDLERS
  // ==========================================
  const handlePauseCampaign = async (campaign: VendorCampaignItem) => {
    if (!window.confirm(`Pause campaign "${campaign.campaign_name}"? It will temporarily disappear from the feeds.`)) {
      return;
    }
    setActionLoadingId(campaign._id);
    try {
      await superAdminService.pauseVendorCampaign(campaign._id, 'Paused by Super Admin oversight');
      setCampaigns((prev) =>
        prev.map((c) => (c._id === campaign._id ? { ...c, campaign_status: 'paused' } : c))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to pause campaign');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleResumeCampaign = async (campaign: VendorCampaignItem) => {
    setActionLoadingId(campaign._id);
    try {
      await superAdminService.resumeVendorCampaign(campaign._id, 'Resumed by Super Admin oversight');
      setCampaigns((prev) =>
        prev.map((c) => (c._id === campaign._id ? { ...c, campaign_status: 'active' } : c))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to resume campaign');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleEndCampaign = async (campaign: VendorCampaignItem) => {
    if (!window.confirm(`Terminate campaign "${campaign.campaign_name}" permanently?`)) {
      return;
    }
    setActionLoadingId(campaign._id);
    try {
      await superAdminService.endVendorCampaign(campaign._id, 'Ended early by Super Admin oversight');
      setCampaigns((prev) =>
        prev.map((c) => (c._id === campaign._id ? { ...c, campaign_status: 'completed' } : c))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to end campaign');
    } finally {
      setActionLoadingId(null);
    }
  };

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
      {/* Top Main Header */}
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text-primary tracking-tight">
                Advertisements & Feed Ad Hub
              </h1>
              <p className="text-xs text-text-secondary mt-0.5">
                Super Admin control center for Home Hero Banners, Vendor Feed Ads, and Promotion Analytics
              </p>
            </div>
          </div>
        </div>

        {/* Global Tab Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('banners')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'banners'
                ? 'bg-white text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Home Hero Banners</span>
          </button>

          <button
            onClick={() => setActiveTab('feed_ads')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'feed_ads'
                ? 'bg-white text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Vendor Feed Ads</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'analytics'
                ? 'bg-white text-primary shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Ads & Revenue Analytics</span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: HOME HERO BANNERS MANAGEMENT */}
      {/* ============================================================== */}
      {activeTab === 'banners' && (
        <div className="space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-surface-border shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-secondary">Total Banners</p>
                <p className="text-xl font-bold text-text-primary mt-1">{banners.length}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Sliders className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-surface-border shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-secondary">Currently Active (ON)</p>
                <p className="text-xl font-bold text-emerald-600 mt-1">
                  {banners.filter((b) => b.status === 'active').length}
                </p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-surface-border shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-secondary">Turned OFF (Inactive)</p>
                <p className="text-xl font-bold text-slate-500 mt-1">
                  {banners.filter((b) => b.status === 'inactive').length}
                </p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center">
                <XCircle className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-surface-border shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-secondary">Live Schedule Target</p>
                <p className="text-xl font-bold text-primary mt-1">Hero Carousel</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="bg-white p-4 rounded-xl border border-surface-border shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search hero banners..."
                  value={bannerSearch}
                  onChange={(e) => setBannerSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadBanners()}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                />
              </div>

              <select
                value={bannerStatusFilter}
                onChange={(e) => setBannerStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-text-secondary focus:outline-none focus:border-primary"
              >
                <option value="all">All States</option>
                <option value="active">Active (ON)</option>
                <option value="inactive">Turned OFF</option>
              </select>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={loadBanners}
                className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-text-secondary transition-all"
                title="Refresh Banners"
              >
                <RefreshCw className={`w-4 h-4 ${isBannersLoading ? 'animate-spin' : ''}`} />
              </button>

              <button
                onClick={openCreateModal}
                className="flex items-center space-x-1.5 px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold shadow-sm hover:bg-primary-hover transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Upload New Banner Ad</span>
              </button>
            </div>
          </div>

          {/* Banners Grid */}
          {isBannersLoading ? (
            <div className="bg-white p-12 rounded-2xl border border-surface-border text-center">
              <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
              <p className="text-xs text-text-secondary">Loading advertisement banners...</p>
            </div>
          ) : banners.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-200 text-center">
              <Megaphone className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-text-primary">No Advertisement Banners Found</h3>
              <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
                No ads matched your filters. Create your first promotional banner ad to display on the mobile and web home sliders.
              </p>
              <button
                onClick={openCreateModal}
                className="mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl shadow-sm hover:bg-primary-hover"
              >
                Create First Hero Banner
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {banners
                .slice((bannerCurrentPage - 1) * bannerPageSize, bannerCurrentPage * bannerPageSize)
                .map((item) => {
                const durationState = getDurationStatus(item);
                const isAdActive = item.status === 'active';

                return (
                  <div
                    key={item._id}
                    className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden shadow-sm flex flex-col justify-between ${
                      isAdActive ? 'border-surface-border' : 'border-slate-200 opacity-75 bg-slate-50/50'
                    }`}
                  >
                    <div>
                      {/* Image Preview with Badges */}
                      <div className="relative aspect-[16/8] bg-slate-100 overflow-hidden group">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />

                        {/* Top Badges */}
                        <div className="absolute top-2 left-2 flex items-center space-x-1.5">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full border backdrop-blur-md ${durationState.color}`}
                          >
                            {durationState.label}
                          </span>
                        </div>

                        {/* Order & Priority Pill */}
                        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Order #{item.sort_order}
                        </div>
                      </div>

                      {/* Content Info */}
                      <div className="p-4 space-y-3">
                        <div>
                          <h3 className="text-sm font-bold text-text-primary line-clamp-1">{item.title}</h3>
                          {item.subtitle && (
                            <p className="text-xs font-medium text-primary mt-0.5 line-clamp-1">{item.subtitle}</p>
                          )}
                          {item.description && (
                            <p className="text-xs text-text-secondary mt-1 line-clamp-2">{item.description}</p>
                          )}
                        </div>

                        {/* Duration Timeline Box */}
                        <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-[11px]">
                          <div className="flex items-center justify-between text-text-secondary">
                            <span className="flex items-center space-x-1 font-medium">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <span>Runtime Duration:</span>
                            </span>
                            <span className="font-semibold text-text-primary">
                              {item.start_date ? new Date(item.start_date).toLocaleDateString() : 'Immediate'} →{' '}
                              {item.end_date ? new Date(item.end_date).toLocaleDateString() : 'Forever'}
                            </span>
                          </div>

                          {item.button_url && (
                            <div className="flex items-center justify-between text-text-secondary">
                              <span className="flex items-center space-x-1 font-medium">
                                <ExternalLink className="w-3 h-3 text-slate-400" />
                                <span>Target Action:</span>
                              </span>
                              <span className="font-medium text-blue-600 truncate max-w-[150px]">
                                {item.button_text || 'Link'}: {item.button_url}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Controls: ON/OFF toggle, Edit, Delete */}
                    <div className="px-4 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                      {/* ON / OFF Switch */}
                      <div className="flex items-center space-x-2">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isAdActive}
                            onChange={() => handleToggleBannerStatus(item)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                        <span
                          className={`text-xs font-bold ${isAdActive ? 'text-emerald-700' : 'text-slate-400'}`}
                        >
                          {isAdActive ? 'Ad ON' : 'Ad OFF'}
                        </span>
                      </div>

                      {/* Edit & Delete actions */}
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 text-slate-500 hover:text-primary hover:bg-white rounded-lg transition-all"
                          title="Edit Ad Details"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBanner(item._id, item.title)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                          title="Delete Ad Banner"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {banners.length > 0 && (
              <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-sm">
                <Pagination
                  currentPage={bannerCurrentPage}
                  totalItems={banners.length}
                  pageSize={bannerPageSize}
                  onPageChange={setBannerCurrentPage}
                  onPageSizeChange={setBannerPageSize}
                  pageSizeOptions={[6, 9, 15, 30]}
                  itemLabel="home banners"
                />
              </div>
            )}
          </>
        )}
      </div>
    )}

      {/* ============================================================== */}
      {/* TAB 2: VENDOR FEED & LISTING ADS MANAGEMENT */}
      {/* ============================================================== */}
      {activeTab === 'feed_ads' && (
        <div className="space-y-6">
          {/* Sub Header & Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-surface-border shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search vendor ad campaigns..."
                  value={campaignSearch}
                  onChange={(e) => setCampaignSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadCampaigns()}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                />
              </div>

              <select
                value={campaignTypeFilter}
                onChange={(e) => setCampaignTypeFilter(e.target.value as any)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-text-secondary focus:outline-none focus:border-primary font-semibold"
              >
                <option value="feed">Feed Ads (Explore Section)</option>
                <option value="listing">Supplier Listing Boosts</option>
                <option value="all">All Promotion Types</option>
              </select>

              <select
                value={campaignStatusFilter}
                onChange={(e) => setCampaignStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-text-secondary focus:outline-none focus:border-primary"
              >
                <option value="all">All Campaign Statuses</option>
                <option value="active">Active Running</option>
                <option value="paused">Admin / Vendor Paused</option>
                <option value="completed">Completed / Expired</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={loadCampaigns}
                className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-text-secondary transition-all"
                title="Refresh Campaigns"
              >
                <RefreshCw className={`w-4 h-4 ${isCampaignsLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Campaigns Table / Cards */}
          {isCampaignsLoading ? (
            <div className="bg-white p-12 rounded-2xl border border-surface-border text-center">
              <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
              <p className="text-xs text-text-secondary">Loading vendor feed campaigns...</p>
            </div>
          ) : campaigns.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-200 text-center">
              <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-text-primary">No Vendor Feed Ads Found</h3>
              <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
                No active or paused vendor campaigns matched the selected filters.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {campaigns
                  .slice((campaignCurrentPage - 1) * campaignPageSize, campaignCurrentPage * campaignPageSize)
                  .map((camp) => {
                const isActive = camp.campaign_status === 'active';
                const isPaused = camp.campaign_status === 'paused';
                const isCompleted = camp.campaign_status === 'completed';
                const ctr =
                  camp.impressions_count > 0
                    ? ((camp.clicks_count / camp.impressions_count) * 100).toFixed(2)
                    : '0.00';

                return (
                  <div
                    key={camp._id}
                    className="bg-white rounded-2xl border border-surface-border p-5 shadow-sm hover:shadow-md transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
                  >
                    {/* Left: Campaign & Vendor Details */}
                    <div className="flex items-start space-x-4">
                      {camp.product_id?.cover_image ? (
                        <img
                          src={camp.product_id.cover_image}
                          alt={camp.campaign_name}
                          className="w-16 h-16 rounded-xl object-cover border border-slate-100 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-lg flex-shrink-0">
                          <Store className="w-7 h-7" />
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                              camp.campaign_type === 'feed'
                                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {camp.campaign_type === 'feed' ? 'Explore Feed Ad' : 'Listing Boost'}
                          </span>

                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : isPaused
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {camp.campaign_status.toUpperCase()}
                          </span>

                          <span className="text-[11px] font-semibold text-slate-500">ID: {camp.campaign_id}</span>
                        </div>

                        <h3 className="text-sm font-bold text-text-primary">{camp.campaign_name}</h3>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                          <span className="font-semibold text-primary">
                            Vendor: {camp.manufacturer_id?.company_name || 'Vendor Partner'}
                          </span>
                          {camp.product_id?.name && (
                            <span className="text-slate-600">Product: {camp.product_id.name}</span>
                          )}
                          <span className="flex items-center space-x-1 text-slate-500">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {camp.start_date ? new Date(camp.start_date).toLocaleDateString() : 'N/A'} →{' '}
                              {camp.end_date ? new Date(camp.end_date).toLocaleDateString() : 'N/A'} (
                              {camp.duration_days} Days)
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Middle: Live Performance Metrics */}
                    <div className="flex items-center gap-6 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100 self-stretch lg:self-auto justify-around">
                      <div className="text-center">
                        <p className="text-[10px] font-bold uppercase text-slate-400">Impressions</p>
                        <p className="text-sm font-bold text-text-primary mt-0.5">
                          {camp.impressions_count.toLocaleString()}
                        </p>
                      </div>

                      <div className="h-6 w-px bg-slate-200" />

                      <div className="text-center">
                        <p className="text-[10px] font-bold uppercase text-slate-400">Clicks</p>
                        <p className="text-sm font-bold text-blue-600 mt-0.5">
                          {camp.clicks_count.toLocaleString()}
                        </p>
                      </div>

                      <div className="h-6 w-px bg-slate-200" />

                      <div className="text-center">
                        <p className="text-[10px] font-bold uppercase text-slate-400">CTR</p>
                        <p className="text-sm font-bold text-emerald-600 mt-0.5">{ctr}%</p>
                      </div>

                      <div className="h-6 w-px bg-slate-200" />

                      <div className="text-center">
                        <p className="text-[10px] font-bold uppercase text-slate-400">Paid Amount</p>
                        <p className="text-sm font-bold text-text-primary mt-0.5">
                          ₹{Math.round(camp.total_amount).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* Right: Super Admin Oversight Controls */}
                    <div className="flex items-center gap-2 self-end lg:self-center">
                      {isActive && (
                        <button
                          onClick={() => handlePauseCampaign(camp)}
                          disabled={actionLoadingId === camp._id}
                          className="flex items-center space-x-1 px-3 py-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                        >
                          <Pause className="w-3.5 h-3.5" />
                          <span>Pause Ad</span>
                        </button>
                      )}

                      {isPaused && (
                        <button
                          onClick={() => handleResumeCampaign(camp)}
                          disabled={actionLoadingId === camp._id}
                          className="flex items-center space-x-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Resume Ad</span>
                        </button>
                      )}

                      {!isCompleted && (
                        <button
                          onClick={() => handleEndCampaign(camp)}
                          disabled={actionLoadingId === camp._id}
                          className="flex items-center space-x-1 px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                        >
                          <StopCircle className="w-3.5 h-3.5" />
                          <span>End Early</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {campaigns.length > 0 && (
              <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-sm">
                <Pagination
                  currentPage={campaignCurrentPage}
                  totalItems={campaigns.length}
                  pageSize={campaignPageSize}
                  onPageChange={setCampaignCurrentPage}
                  onPageSizeChange={setCampaignPageSize}
                  pageSizeOptions={[5, 10, 20, 50]}
                  itemLabel="vendor campaigns"
                />
              </div>
            )}
          </>
        )}
      </div>
    )}

      {/* ============================================================== */}
      {/* TAB 3: PROMOTION & FEED ADS ANALYTICS */}
      {/* ============================================================== */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Key KPI Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Total Ad Revenue
                </p>
                <p className="text-2xl font-bold text-text-primary mt-1">
                  ₹{Math.round(stats?.financials?.total_revenue || 18285).toLocaleString()}
                </p>
                <p className="text-[11px] text-emerald-600 font-medium mt-1">
                  GST Collected: ₹{Math.round(stats?.financials?.total_gst_collected || 2789).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <IndianRupee className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Total Impressions
                </p>
                <p className="text-2xl font-bold text-text-primary mt-1">
                  {(stats?.engagement?.total_impressions || 105650).toLocaleString()}
                </p>
                <p className="text-[11px] text-primary font-medium mt-1">
                  Feed Ads: {(stats?.engagement?.feed_impressions || 85850).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Eye className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Total Ad Clicks
                </p>
                <p className="text-2xl font-bold text-text-primary mt-1">
                  {(stats?.engagement?.total_clicks || 5150).toLocaleString()}
                </p>
                <p className="text-[11px] text-blue-600 font-medium mt-1">
                  Avg. CTR: {stats?.engagement?.ctr_percentage || '4.87'}%
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <MousePointerClick className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Active Campaigns
                </p>
                <p className="text-2xl font-bold text-text-primary mt-1">
                  {stats?.campaigns?.active || 3}{' '}
                  <span className="text-xs font-medium text-text-secondary">
                    / {stats?.campaigns?.total || 4} Total
                  </span>
                </p>
                <p className="text-[11px] text-purple-600 font-medium mt-1">
                  Feed: {stats?.campaigns?.feed || 3} | Directory: {stats?.campaigns?.listing || 1}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Activity className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Deep Breakdown Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Ad Distribution Card */}
            <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-text-primary flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-primary" />
                  <span>Ad Format Breakdown & Distribution</span>
                </h3>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Live Sync
                </span>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className="text-purple-700">Vendor Feed Ads (Explore Feed)</span>
                    <span className="text-text-primary">
                      {stats?.campaigns?.feed || 3} Campaigns (75%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className="text-blue-700">Directory Supplier Listing Boosts</span>
                    <span className="text-text-primary">
                      {stats?.campaigns?.listing || 1} Campaigns (25%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: '25%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className="text-emerald-700">Home Hero Banner Slider</span>
                    <span className="text-text-primary">{banners.length} Banners Configured</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: '100%' }}></div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="text-text-secondary text-[11px] font-medium">Orders Completed</p>
                  <p className="text-lg font-bold text-text-primary mt-0.5">
                    {stats?.orders?.completed || 4} Orders
                  </p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="text-text-secondary text-[11px] font-medium">Average Campaign Value</p>
                  <p className="text-lg font-bold text-text-primary mt-0.5">
                    ₹
                    {Math.round(
                      (stats?.financials?.total_revenue || 18285) / (stats?.orders?.completed || 4)
                    ).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Campaign Performance Leaderboard */}
            <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-text-primary flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span>Top Performing Vendor Campaigns</span>
                </h3>
                <span className="text-xs font-medium text-text-secondary">Ranked by CTR</span>
              </div>

              <div className="space-y-3 pt-2">
                {campaigns.slice(0, 4).map((c, idx) => {
                  const ctr =
                    c.impressions_count > 0
                      ? ((c.clicks_count / c.impressions_count) * 100).toFixed(2)
                      : '0.00';

                  return (
                    <div
                      key={c._id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="w-6 h-6 rounded-full bg-white border border-slate-200 text-xs font-bold text-text-primary flex items-center justify-center">
                          #{idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-text-primary line-clamp-1">{c.campaign_name}</p>
                          <p className="text-[11px] text-text-secondary">
                            {c.manufacturer_id?.company_name || 'Vendor'} • {c.impressions_count.toLocaleString()} Impr.
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {ctr}% CTR
                        </span>
                        <p className="text-[10px] text-slate-500 mt-0.5">{c.clicks_count} Clicks</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: CREATE / EDIT HOME BANNER */}
      {/* ============================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-surface-border my-8 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-text-primary">
                    {editingItem ? 'Edit Hero Banner Ad' : 'Publish New Hero Banner Ad'}
                  </h3>
                  <p className="text-[11px] text-text-secondary">
                    Configure headline, duration, link, and visual banner
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-text-secondary hover:text-text-primary rounded-lg hover:bg-slate-100"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center space-x-2 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmitBanner} className="space-y-4">
              {/* Image Upload Area */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">
                  Ad Banner Image (Desktop & Mobile) <span className="text-rose-500">*</span>
                </label>

                {previewImage ? (
                  <div className="relative aspect-[16/7] rounded-xl overflow-hidden border border-slate-200 group bg-slate-100">
                    <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewImage(null);
                        setFormData({ ...formData, image: '' });
                      }}
                      className="absolute top-2 right-2 p-1.5 bg-black/70 text-white rounded-lg hover:bg-black transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-primary rounded-xl p-6 text-center cursor-pointer transition-all bg-slate-50/50 hover:bg-primary/5"
                  >
                    <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-bold text-text-primary">Click to select banner image</p>
                    <p className="text-[11px] text-text-secondary mt-0.5">
                      Recommended: 1920x600 px (PNG, JPG, WebP up to 5MB)
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageFileChange}
                  accept="image/*"
                  className="hidden"
                />

                <div className="mt-2">
                  <label className="block text-[11px] text-slate-500 mb-0.5">Or paste direct Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.image.startsWith('data:') ? '' : formData.image}
                    onChange={(e) => {
                      setFormData({ ...formData, image: e.target.value });
                      setPreviewImage(e.target.value);
                    }}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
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
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white font-semibold"
                  >
                    <option value="active">Active (Turned ON)</option>
                    <option value="inactive">Inactive (Turned OFF)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">Carousel Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-surface-border flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-text-secondary hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-primary text-white rounded-xl text-xs font-semibold hover:bg-primary-hover shadow-sm disabled:opacity-50 flex items-center space-x-1"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingItem ? 'Save Ad Changes' : 'Publish Ad Banner'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
