import React, { useState, useEffect } from 'react';
import {
  GitFork,
  Plus,
  Search,
  RefreshCw,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Building2,
  MapPin,
  Filter,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { Pagination } from '../components/Pagination';

interface AssignedVendor {
  vendor_id: any;
  regions: string[];
  priority: number;
  max_leads_per_day?: number;
  is_active: boolean;
}

interface RoutingRule {
  _id: string;
  title: string;
  rule_type: 'stone_gallery' | 'category' | 'service' | 'general_rfq' | 'banner';
  stone_color_id?: any;
  stone_color_name?: string;
  category_name?: string;
  service_name?: string;
  assigned_vendors: AssignedVendor[];
  requirement_filters?: {
    min_quantity?: number;
    unit?: string;
    allowed_materials?: string[];
    allowed_finishes?: string[];
  };
  status: 'active' | 'inactive';
  notes?: string;
  createdAt: string;
}

export const InquiryRoutingHubPage: React.FC = () => {
  const [rules, setRules] = useState<RoutingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Candidates for building rules
  const [candidates, setCandidates] = useState<{
    vendors: any[];
    stoneColors: any[];
    services: any[];
  }>({
    vendors: [],
    stoneColors: [],
    services: []
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RoutingRule | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    rule_type: 'stone_gallery' as 'stone_gallery' | 'category' | 'service' | 'general_rfq' | 'banner',
    stone_color_id: '',
    stone_color_name: '',
    category_name: '',
    service_name: '',
    status: 'active' as 'active' | 'inactive',
    notes: '',
    assigned_vendors: [] as AssignedVendor[],
    requirement_filters: {
      min_quantity: undefined as number | undefined,
      unit: 'Sq Ft'
    }
  });

  // Assign Vendor Subform State
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [vendorRegionsInput, setVendorRegionsInput] = useState('All India');
  const [vendorPriority, setVendorPriority] = useState(1);

  const loadData = async () => {
    try {
      setLoading(true);
      const [rulesRes, candidatesRes] = await Promise.all([
        superAdminService.getInquiryRoutingRules({
          rule_type: typeFilter !== 'all' ? typeFilter : undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          search: search || undefined
        }),
        superAdminService.getInquiryRoutingCandidates().catch(() => ({
          vendors: [],
          stoneColors: [],
          services: []
        }))
      ]);

      setRules(Array.isArray(rulesRes) ? rulesRes : rulesRes?.data || []);
      setCandidates(candidatesRes || { vendors: [], stoneColors: [], services: [] });
    } catch (err: any) {
      console.error('Failed to load inquiry routing rules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [typeFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingRule(null);
    setFormData({
      title: '',
      rule_type: 'stone_gallery',
      stone_color_id: '',
      stone_color_name: '',
      category_name: '',
      service_name: '',
      status: 'active',
      notes: '',
      assigned_vendors: [],
      requirement_filters: {
        min_quantity: undefined,
        unit: 'Sq Ft'
      }
    });
    setSelectedVendorId('');
    setVendorRegionsInput('All India');
    setVendorPriority(1);
    setFeedback(null);
    setIsModalOpen(true);
  };

  const openEditModal = (rule: RoutingRule) => {
    setEditingRule(rule);
    setFormData({
      title: rule.title,
      rule_type: rule.rule_type,
      stone_color_id: rule.stone_color_id?._id || rule.stone_color_id || '',
      stone_color_name: rule.stone_color_name || '',
      category_name: rule.category_name || '',
      service_name: rule.service_name || '',
      status: rule.status,
      notes: rule.notes || '',
      assigned_vendors: rule.assigned_vendors || [],
      requirement_filters: {
        min_quantity: rule.requirement_filters?.min_quantity,
        unit: rule.requirement_filters?.unit || 'Sq Ft'
      }
    });
    setSelectedVendorId('');
    setVendorRegionsInput('All India');
    setVendorPriority((rule.assigned_vendors?.length || 0) + 1);
    setFeedback(null);
    setIsModalOpen(true);
  };

  const handleAddVendorToRule = () => {
    if (!selectedVendorId) return;
    const vendorObj = candidates.vendors.find((v) => v._id === selectedVendorId);
    if (!vendorObj) return;

    if (formData.assigned_vendors.some((a) => (a.vendor_id?._id || a.vendor_id) === selectedVendorId)) {
      alert('This vendor is already added to this routing rule.');
      return;
    }

    const regions = vendorRegionsInput
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const newAssignment: AssignedVendor = {
      vendor_id: vendorObj,
      regions: regions.length > 0 ? regions : ['All India'],
      priority: vendorPriority,
      is_active: true
    };

    setFormData((prev) => ({
      ...prev,
      assigned_vendors: [...prev.assigned_vendors, newAssignment]
    }));
    setSelectedVendorId('');
    setVendorRegionsInput('All India');
    setVendorPriority(formData.assigned_vendors.length + 2);
  };

  const handleRemoveVendor = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      assigned_vendors: prev.assigned_vendors.filter((_, i) => i !== index)
    }));
  };

  const handleToggleVendorActive = (index: number) => {
    setFormData((prev) => {
      const updated = [...prev.assigned_vendors];
      updated[index] = { ...updated[index], is_active: !updated[index].is_active };
      return { ...prev, assigned_vendors: updated };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFeedback({ type: 'error', message: 'Rule title is required.' });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const payload: any = {
        title: formData.title,
        rule_type: formData.rule_type,
        status: formData.status,
        notes: formData.notes,
        requirement_filters: formData.requirement_filters,
        assigned_vendors: formData.assigned_vendors.map((v) => ({
          vendor_id: v.vendor_id?._id || v.vendor_id,
          regions: v.regions,
          priority: v.priority,
          is_active: v.is_active
        }))
      };

      if (formData.rule_type === 'stone_gallery') {
        payload.stone_color_id = formData.stone_color_id || undefined;
        payload.stone_color_name = formData.stone_color_name || undefined;
      } else if (formData.rule_type === 'category') {
        payload.category_name = formData.category_name || undefined;
      } else if (formData.rule_type === 'service') {
        payload.service_name = formData.service_name || undefined;
      }

      if (editingRule) {
        await superAdminService.updateInquiryRoutingRule(editingRule._id, payload);
        setFeedback({ type: 'success', message: 'Routing rule updated successfully!' });
      } else {
        await superAdminService.createInquiryRoutingRule(payload);
        setFeedback({ type: 'success', message: 'Routing rule created successfully!' });
      }

      await loadData();
      setTimeout(() => {
        setIsModalOpen(false);
      }, 1000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to save routing rule'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete routing rule "${title}"?`)) return;
    try {
      await superAdminService.deleteInquiryRoutingRule(id);
      setRules((prev) => prev.filter((r) => r._id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete rule');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <GitFork className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-text-primary tracking-tight">
                  Targeted Inquiry Routing & Vendor Allocation Hub
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Direct Inquiries Active
                </span>
              </div>
              <p className="text-xs text-text-secondary mt-0.5">
                Pre-assign specific vendors to receive buyer inquiries based on stone variety, category, and regional serviceability. Buyers never see vendor selection screens.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={loadData}
            className="p-2 border border-surface-border rounded-xl hover:bg-slate-50 text-slate-600 transition-all text-xs font-semibold flex items-center space-x-1"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl transition-all text-xs font-semibold flex items-center space-x-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create Routing Rule</span>
          </button>
        </div>
      </div>

      {/* Explanation Banner */}
      <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent border border-indigo-100 rounded-2xl p-4 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed text-slate-700">
          <span className="font-bold text-slate-900">How Direct Targeted Routing Works: </span>
          When a customer clicks <span className="font-semibold text-indigo-900">"Submit Inquiry"</span> in the Mobile App (Stone Gallery, Main Category, or Transport/Services), the app opens a direct specification screen. The system matches the inquiry requirements (Stone color, Area/State, Specs) against the active rules below and dispatches leads <span className="font-semibold text-emerald-700">exclusively to the pre-selected vendors configured here</span>.
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-surface-border p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search rules by title, stone, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadData()}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-text-secondary focus:outline-none focus:border-primary font-medium"
          >
            <option value="all">All Rule Types</option>
            <option value="stone_gallery">Stone Gallery Colors</option>
            <option value="category">Main Categories</option>
            <option value="service">Support & Industrial Services</option>
            <option value="general_rfq">General Post Requirement RFQs</option>
            <option value="banner">Home Banner Campaigns</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-text-secondary focus:outline-none focus:border-primary font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Rules</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Rules Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-surface-border p-12 text-center text-text-secondary text-xs">
          Loading targeted inquiry routing rules...
        </div>
      ) : rules.length === 0 ? (
        <div className="bg-white rounded-2xl border border-surface-border p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
            <GitFork className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-text-primary">No Routing Rules Configured</h3>
          <p className="text-xs text-text-secondary mt-1 max-w-md mx-auto">
            Create routing rules to designate which vendors receive buyer inquiries for specific stones, categories, or regions.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl"
          >
            Create First Routing Rule
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rules
              .slice((currentPage - 1) * pageSize, currentPage * pageSize)
              .map((rule) => {
                const activeVendors = rule.assigned_vendors.filter((v) => v.is_active);

                return (
                  <div
                    key={rule._id}
                    className="bg-white rounded-2xl border border-surface-border p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Bar with Badge */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                              {rule.title}
                            </h3>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                rule.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-400'
                              }`}
                            >
                              {rule.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5 capitalize">
                            Scope: <span className="text-slate-700 font-semibold">{rule.rule_type.replace('_', ' ')}</span>
                            {rule.stone_color_name && ` • Stone: ${rule.stone_color_name}`}
                            {rule.category_name && ` • Category: ${rule.category_name}`}
                            {rule.service_name && ` • Service: ${rule.service_name}`}
                          </p>
                        </div>

                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={() => openEditModal(rule)}
                            className="p-1.5 text-slate-400 hover:text-primary rounded-lg hover:bg-slate-50 transition-all"
                            title="Edit Routing Rule"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(rule._id, rule.title)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all"
                            title="Delete Rule"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Assigned Vendors Matrix */}
                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-600 flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            <span>Allocated Vendors ({activeVendors.length} active)</span>
                          </span>
                        </div>

                        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                          {rule.assigned_vendors.map((vendorItem, vIdx) => {
                            const name = vendorItem.vendor_id?.business_name || 'Selected Vendor';
                            const type = vendorItem.vendor_id?.business_type || vendorItem.vendor_id?.category || 'Vendor';

                            return (
                              <div
                                key={vIdx}
                                className={`p-2 rounded-xl text-xs flex items-center justify-between ${
                                  vendorItem.is_active
                                    ? 'bg-slate-50 border border-slate-100'
                                    : 'bg-slate-100/50 text-slate-400 border border-dashed border-slate-200'
                                }`}
                              >
                                <div className="min-w-0 pr-2">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-slate-900 truncate text-[11px]">{name}</span>
                                    <span className="text-[9px] bg-white border border-slate-200 px-1 py-0.2 rounded font-medium text-slate-600">
                                      {type}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-1 mt-0.5">
                                    <span className="text-[10px] text-slate-400">Regions:</span>
                                    {vendorItem.regions.map((reg, rIdx) => (
                                      <span
                                        key={rIdx}
                                        className="text-[10px] font-medium bg-indigo-50 text-indigo-700 px-1 py-0.2 rounded"
                                      >
                                        {reg}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                  Priority #{vendorItem.priority}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Rule Footer */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{rule.notes || 'Direct inquiry dispatch enabled'}</span>
                      <span className="font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                        {rule.assigned_vendors.length} Vendor Routing Targets
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-sm">
            <Pagination
              currentPage={currentPage}
              totalItems={rules.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[8, 16, 24]}
              itemLabel="routing rules"
            />
          </div>
        </>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-surface-border w-full max-w-2xl overflow-hidden shadow-xl my-8">
            <div className="p-5 border-b border-surface-border flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-sm font-bold text-text-primary">
                  {editingRule ? 'Edit Inquiry Routing Rule' : 'Create Inquiry Routing Rule'}
                </h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Designate pre-selected vendors who will exclusively receive buyer inquiries matching these conditions.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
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

              {/* Title & Scope */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">
                    Rule Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Black Galaxy North India Routing"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">
                    Inquiry Scope Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.rule_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rule_type: e.target.value as any
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
                  >
                    <option value="stone_gallery">Stone Gallery (Granite / Marble Color)</option>
                    <option value="category">Main Product Category</option>
                    <option value="service">Support / Industrial Service</option>
                    <option value="general_rfq">General RFQ / Post Requirement</option>
                    <option value="banner">Home Banner Campaign</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Target Selection based on Scope */}
              {formData.rule_type === 'stone_gallery' && (
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">
                    Target Stone Variety
                  </label>
                  <select
                    value={formData.stone_color_id}
                    onChange={(e) => {
                      const id = e.target.value;
                      const stone = candidates.stoneColors.find((s) => s._id === id);
                      setFormData({
                        ...formData,
                        stone_color_id: id,
                        stone_color_name: stone?.name || ''
                      });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
                  >
                    <option value="">-- Choose Stone Variety --</option>
                    {candidates.stoneColors.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.origin || 'India'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formData.rule_type === 'category' && (
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">
                    Category Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Granite Slabs, Marble Blocks, Sandstone"
                    value={formData.category_name}
                    onChange={(e) => setFormData({ ...formData, category_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>
              )}

              {formData.rule_type === 'service' && (
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">
                    Service Name
                  </label>
                  <select
                    value={formData.service_name}
                    onChange={(e) => setFormData({ ...formData, service_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
                  >
                    <option value="">-- Choose Service --</option>
                    <option value="Transport & Logistics">Transport & Logistics</option>
                    <option value="Brazing & Sawing">Brazing & Sawing</option>
                    <option value="Crane & Material Handling">Crane & Material Handling</option>
                    <option value="Polishing & Processing">Polishing & Processing</option>
                    {candidates.services?.map((svc) => (
                      <option key={svc._id} value={svc.name}>
                        {svc.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* PRE-SELECTED VENDOR MATRIX */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-primary" />
                    <span>Assign Pre-Selected Vendors & Regional Filters</span>
                  </label>
                  <span className="text-[10px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    {formData.assigned_vendors.length} Vendors Added
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  When a buyer selects their region and submits an inquiry, only vendors matching their area will receive the lead.
                </p>

                {/* Sub-form to add vendor */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 pt-1">
                  <div className="md:col-span-5">
                    <select
                      value={selectedVendorId}
                      onChange={(e) => setSelectedVendorId(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
                    >
                      <option value="">-- Pick Vendor --</option>
                      {candidates.vendors.map((v) => (
                        <option key={v._id} value={v._id}>
                          {v.business_name} ({v.business_type || v.category || 'Vendor'}) - {v.address?.state || 'India'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-4">
                    <input
                      type="text"
                      placeholder="Regions (e.g. Rajasthan, All India)"
                      value={vendorRegionsInput}
                      onChange={(e) => setVendorRegionsInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <button
                      type="button"
                      onClick={handleAddVendorToRule}
                      disabled={!selectedVendorId}
                      className="w-full py-1.5 px-3 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl disabled:opacity-40 transition-all flex items-center justify-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Assign</span>
                    </button>
                  </div>
                </div>

                {/* List of currently assigned vendors */}
                {formData.assigned_vendors.length > 0 ? (
                  <div className="space-y-1.5 pt-2 max-h-48 overflow-y-auto pr-1">
                    {formData.assigned_vendors.map((item, idx) => {
                      const vendorName = item.vendor_id?.business_name || 'Selected Vendor';
                      const vendorType = item.vendor_id?.business_type || item.vendor_id?.category || 'Vendor';
                      const state = item.vendor_id?.address?.state || '';

                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-xl text-xs shadow-2xs"
                        >
                          <div className="flex-1 min-w-0 pr-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 truncate">{vendorName}</span>
                              <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                                {vendorType}
                              </span>
                              {state && <span className="text-[10px] text-slate-400">({state})</span>}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              <span className="text-[10px] text-slate-400 font-medium">Routes to:</span>
                              {item.regions.map((reg, rIdx) => (
                                <span
                                  key={rIdx}
                                  className="text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.2 rounded"
                                >
                                  {reg}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleVendorActive(idx)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                item.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'
                              }`}
                            >
                              {item.is_active ? 'Active' : 'Muted'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveVendor(idx)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                              title="Remove vendor"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic pt-1">
                    No vendors assigned yet. Add one or more vendors above.
                  </p>
                )}
              </div>

              {/* Requirement Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">
                    Minimum Quantity (Optional)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 1000"
                    value={formData.requirement_filters.min_quantity || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        requirement_filters: {
                          ...formData.requirement_filters,
                          min_quantity: e.target.value ? Number(e.target.value) : undefined
                        }
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
                  >
                    <option value="active">Active (Enforce Routing)</option>
                    <option value="inactive">Inactive (Paused)</option>
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">Internal Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g., Exclusively routes Black Galaxy slab inquiries to our primary verified quarry partners in AP and Rajasthan."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
                />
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
                  {isSubmitting ? 'Saving...' : editingRule ? 'Update Rule' : 'Save Routing Rule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
