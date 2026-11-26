import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GitFork,
  Plus,
  Search,
  RefreshCw,
  Edit3,
  Trash2,
  Building2
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { Pagination } from '../components/Pagination';
import { useToast } from '../components/Toast';

interface AssignedVendor {
  vendor_id: any;
  regions: string[];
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
  const navigate = useNavigate();
  const toast = useToast();

  const [rules, setRules] = useState<RoutingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const loadData = async () => {
    try {
      setLoading(true);
      const rulesRes = await superAdminService.getInquiryRoutingRules({
        rule_type: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: search || undefined
      });

      setRules(Array.isArray(rulesRes) ? rulesRes : rulesRes?.data || []);
    } catch (err: any) {
      toast.error('Failed to load inquiry routing rules');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [typeFilter, statusFilter]);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete routing rule "${title}"?`)) return;
    try {
      await superAdminService.deleteInquiryRoutingRule(id);
      setRules((prev) => prev.filter((r) => r._id !== id));
      toast.success(`Routing rule "${title}" deleted`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete rule');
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
          <Link
            to="/inquiry-routing/new"
            className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl transition-all text-xs font-semibold flex items-center space-x-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create Routing Rule</span>
          </Link>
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
          <Link
            to="/inquiry-routing/new"
            className="mt-4 inline-block px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl"
          >
            Create First Routing Rule
          </Link>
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
                          <Link
                            to={`/inquiry-routing/${rule._id}/edit`}
                            className="p-1.5 text-slate-400 hover:text-primary rounded-lg hover:bg-slate-50 transition-all"
                            title="Edit Routing Rule on Full Page"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>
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

                                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded shrink-0">
                                  Pre-Selected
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
    </div>
  );
};
