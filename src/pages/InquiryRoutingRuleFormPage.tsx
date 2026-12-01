import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  GitFork,
  Building2,
  Plus,
  Trash2,
  Save,
  CheckCircle2
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { useToast } from '../components/Toast';

interface AssignedVendor {
  vendor_id: any;
  regions: string[];
  max_leads_per_day?: number;
  is_active: boolean;
}

export const InquiryRoutingRuleFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id && id !== 'new');
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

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

  const [candidates, setCandidates] = useState<{
    vendors: any[];
    stoneColors: any[];
    services: any[];
  }>({
    vendors: [],
    stoneColors: [],
    services: []
  });

  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [vendorRegionsInput, setVendorRegionsInput] = useState('All India');
  const [vendorSearch, setVendorSearch] = useState('');
  const [vendorStateFilter, setVendorStateFilter] = useState('');
  const [vendorDistrictFilter, setVendorDistrictFilter] = useState('');
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rulesRes, candidatesRes] = await Promise.all([
          isEdit ? superAdminService.getInquiryRoutingRules() : Promise.resolve([]),
          superAdminService.getInquiryRoutingCandidates().catch(() => ({
            vendors: [],
            stoneColors: [],
            services: []
          }))
        ]);

        setCandidates(candidatesRes || { vendors: [], stoneColors: [], services: [] });

        if (isEdit && id) {
          const list = Array.isArray(rulesRes) ? rulesRes : rulesRes?.data || [];
          const rule = list.find((r: any) => r._id === id);

          if (rule) {
            setFormData({
              title: rule.title || '',
              rule_type: rule.rule_type || 'stone_gallery',
              stone_color_id: rule.stone_color_id?._id || rule.stone_color_id || '',
              stone_color_name: rule.stone_color_name || '',
              category_name: rule.category_name || '',
              service_name: rule.service_name || '',
              status: rule.status || 'active',
              notes: rule.notes || '',
              assigned_vendors: rule.assigned_vendors || [],
              requirement_filters: {
                min_quantity: rule.requirement_filters?.min_quantity,
                unit: rule.requirement_filters?.unit || 'Sq Ft'
              }
            });
          } else {
            toast.error('Routing rule not found');
            navigate('/inquiry-routing');
          }
        }
      } catch (err: any) {
        toast.error('Failed to load routing rule details');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, isEdit]);

  const handleAddVendor = () => {
    if (!selectedVendorId) return;
    const vendorObj = candidates.vendors.find((v) => v._id === selectedVendorId);
    if (!vendorObj) return;

    if (formData.assigned_vendors.some((a) => (a.vendor_id?._id || a.vendor_id) === selectedVendorId)) {
      toast.warning('This vendor is already added to this routing rule.');
      return;
    }

    const regions = vendorRegionsInput
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const newAssignment: AssignedVendor = {
      vendor_id: vendorObj,
      regions: regions.length > 0 ? regions : ['All India'],
      is_active: true
    };

    setFormData((prev) => ({
      ...prev,
      assigned_vendors: [...prev.assigned_vendors, newAssignment]
    }));
    setSelectedVendorId('');
    setVendorRegionsInput('All India');
    toast.info(`Assigned ${vendorObj.business_name}`);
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
      toast.error('Rule title is required');
      return;
    }

    setSubmitting(true);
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

      if (isEdit && id) {
        await superAdminService.updateInquiryRoutingRule(id, payload);
        toast.success('Inquiry routing rule updated successfully');
      } else {
        await superAdminService.createInquiryRoutingRule(payload);
        toast.success('Inquiry routing rule created successfully');
      }
      navigate('/inquiry-routing');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to save routing rule');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-surface-border p-12 text-center text-xs text-text-secondary">
        Loading routing rule editor...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            to="/inquiry-routing"
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-text-primary tracking-tight">
              {isEdit ? `Edit Rule: ${formData.title}` : 'New Targeted Routing Rule'}
            </h1>
            <p className="text-xs text-text-secondary mt-0.5">
              Designate vendors who will receive customer inquiries without any vendor picker shown to the user.
            </p>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center space-x-1.5 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Rule'}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Rule Details Card */}
        <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-bold text-text-primary pb-3 border-b border-surface-border flex items-center gap-2">
            <GitFork className="w-4 h-4 text-primary" />
            <span>Rule Definition & Inquiry Scope</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">
                Rule Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Black Galaxy North India Routing"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">
                Inquiry Scope Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.rule_type}
                onChange={(e) => setFormData({ ...formData, rule_type: e.target.value as any })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
              >
                <option value="stone_gallery">Stone Gallery (Granite / Marble Variety)</option>
                <option value="category">Main Product Category</option>
                <option value="service">Support / Industrial Service</option>
                <option value="general_rfq">General RFQ / Post Requirement</option>
                <option value="banner">Home Banner Campaign</option>
              </select>
            </div>
          </div>

          {/* Scope Specific Inputs */}
          {formData.rule_type === 'stone_gallery' && (
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Target Stone Variety</label>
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
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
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
              <label className="block text-xs font-bold text-text-primary mb-1">Category Name</label>
              <input
                type="text"
                placeholder="e.g. Granite Slabs, Marble Blocks"
                value={formData.category_name}
                onChange={(e) => setFormData({ ...formData, category_name: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>
          )}

          {formData.rule_type === 'service' && (
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Service Name</label>
              <select
                value={formData.service_name}
                onChange={(e) => setFormData({ ...formData, service_name: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Minimum Quantity Requirement (Optional)</label>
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
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Rule Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
              >
                <option value="active">Active (Actively Route Inquiries)</option>
                <option value="inactive">Inactive (Paused)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">Internal Notes</label>
            <textarea
              rows={2}
              placeholder="Internal reasoning or instructions regarding this vendor allocation..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
            />
          </div>
        </div>

        {/* Pre-Selected Vendors Card */}
        <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-surface-border">
            <div>
              <h2 className="text-sm font-bold text-text-primary flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                <span>Pre-Selected Recipient Vendors</span>
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                All pre-selected vendors matching the buyer's region receive the lead directly and equally.
              </p>
            </div>
            <span className="text-xs font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
              {formData.assigned_vendors.length} Vendors
            </span>
          </div>

          {/* Vendor Filters */}
          {(() => {
            const getVendorName = (v: any) => v.company_name || v.business_name || v.businessName || 'Unnamed Vendor';
            const getVendorType = (v: any) => v.business_type || v.category || 'Vendor';

            const uniqueStates = Array.from(new Set(candidates.vendors.map((v) => v.address?.state).filter(Boolean))).sort();
            const uniqueDistricts = Array.from(
              new Set(
                candidates.vendors
                  .filter((v) => !vendorStateFilter || v.address?.state === vendorStateFilter)
                  .map((v) => v.address?.district)
                  .filter(Boolean)
              )
            ).sort();
            const uniqueCategories = Array.from(new Set(candidates.vendors.map((v) => getVendorType(v)).filter(Boolean))).sort();

            const filteredVendors = candidates.vendors.filter((v) => {
              const name = getVendorName(v).toLowerCase();
              const state = v.address?.state || '';
              const district = v.address?.district || '';
              const cat = getVendorType(v);

              if (vendorSearch && !name.includes(vendorSearch.toLowerCase())) return false;
              if (vendorStateFilter && state !== vendorStateFilter) return false;
              if (vendorDistrictFilter && district !== vendorDistrictFilter) return false;
              if (vendorCategoryFilter && cat !== vendorCategoryFilter) return false;
              return true;
            });

            return (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 p-3 bg-slate-50/80 rounded-xl border border-slate-200/80">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Search Vendor Name</label>
                    <input
                      type="text"
                      placeholder="Type business name..."
                      value={vendorSearch}
                      onChange={(e) => setVendorSearch(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">State</label>
                    <select
                      value={vendorStateFilter}
                      onChange={(e) => {
                        setVendorStateFilter(e.target.value);
                        setVendorDistrictFilter('');
                      }}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                    >
                      <option value="">All States</option>
                      {uniqueStates.map((s: any) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">District</label>
                    <select
                      value={vendorDistrictFilter}
                      onChange={(e) => setVendorDistrictFilter(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                    >
                      <option value="">All Districts</option>
                      {uniqueDistricts.map((d: any) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Category / Type</label>
                    <select
                      value={vendorCategoryFilter}
                      onChange={(e) => setVendorCategoryFilter(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                    >
                      <option value="">All Categories</option>
                      {uniqueCategories.map((c: any) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Add Vendor Bar */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="md:col-span-6">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Choose Registered Vendor ({filteredVendors.length} matching)
                    </label>
                    <select
                      value={selectedVendorId}
                      onChange={(e) => setSelectedVendorId(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
                    >
                      <option value="">-- Pick Vendor --</option>
                      {filteredVendors.map((v) => (
                        <option key={v._id} value={v._id}>
                          {getVendorName(v)} ({getVendorType(v)}) - {v.address?.district ? `${v.address.district}, ` : ''}{v.address?.state || 'India'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-4">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Applicable Regions</label>
                    <input
                      type="text"
                      placeholder="e.g. Rajasthan, All India"
                      value={vendorRegionsInput}
                      onChange={(e) => setVendorRegionsInput(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="md:col-span-2 flex items-end">
                    <button
                      type="button"
                      onClick={handleAddVendor}
                      disabled={!selectedVendorId}
                      className="w-full py-2 px-3 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl disabled:opacity-40 transition-all flex items-center justify-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Assign</span>
                    </button>
                  </div>
                </div>
              </>
            );
          })()}

          {/* List of Vendors */}
          {formData.assigned_vendors.length > 0 ? (
            <div className="space-y-2 pt-2">
              {formData.assigned_vendors.map((item, idx) => {
                const vendorName = item.vendor_id?.company_name || item.vendor_id?.business_name || item.vendor_id?.businessName || 'Selected Vendor';
                const vendorType = item.vendor_id?.business_type || item.vendor_id?.category || 'Vendor';
                const state = item.vendor_id?.address?.state || '';

                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{vendorName}</span>
                        <span className="text-[10px] font-semibold bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded">
                          {vendorType}
                        </span>
                        {state && <span className="text-[11px] text-slate-400">({state})</span>}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1.5 items-center">
                        <span className="text-[11px] text-slate-400 font-medium">Routes to:</span>
                        {item.regions.map((reg, rIdx) => (
                          <span
                            key={rIdx}
                            className="text-[10px] font-semibold bg-white text-indigo-800 border border-indigo-200 px-2 py-0.5 rounded"
                          >
                            {reg}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => handleToggleVendorActive(idx)}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                          item.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {item.is_active ? 'Active' : 'Muted'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveVendor(idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                        title="Remove vendor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic py-2">
              No vendors assigned yet. Add one or more vendors above.
            </p>
          )}
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <Link
            to="/inquiry-routing"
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
            <span>{submitting ? 'Saving...' : isEdit ? 'Update Routing Rule' : 'Save Routing Rule'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
