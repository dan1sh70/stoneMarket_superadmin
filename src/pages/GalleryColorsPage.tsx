import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Palette,
  Plus,
  Search,
  RefreshCw,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  MapPin
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { Pagination } from '../components/Pagination';
import { useToast } from '../components/Toast';

interface AssignedVendorItem {
  vendor_id: any;
  regions: string[];
  is_active: boolean;
}

interface GalleryColorItem {
  _id: string;
  name: string;
  image: string;
  color_group?: string;
  origin?: string;
  description?: string;
  status: 'active' | 'inactive';
  sort_order: number;
  assigned_vendors?: AssignedVendorItem[];
  createdAt: string;
}

export const GalleryColorsPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [colors, setColors] = useState<GalleryColorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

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
      toast.error('Failed to load gallery colors');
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

  const handleToggleStatus = async (item: GalleryColorItem) => {
    const nextStatus = item.status === 'active' ? 'inactive' : 'active';
    try {
      await superAdminService.toggleGalleryColorStatus(item._id, nextStatus);
      setColors((prev) =>
        prev.map((c) => (c._id === item._id ? { ...c, status: nextStatus } : c))
      );
      toast.success(`"${item.name}" set to ${nextStatus}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the gallery?`)) {
      return;
    }
    try {
      await superAdminService.deleteGalleryColor(id);
      setColors((prev) => prev.filter((c) => c._id !== id));
      toast.success(`"${name}" removed from gallery`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete stone color');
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
                Manage natural granite, marble, and stone color varieties displayed in the public gallery and targeted inquiry routing.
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
          <Link
            to="/gallery-colors/new"
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Stone Variety</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-surface-border p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full md:max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search stones by name, origin, color group..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-primary focus:bg-white"
          />
        </form>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium focus:outline-none focus:border-primary"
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
            Upload stone texture images from your gallery to populate the catalog and direct inquiry system.
          </p>
          <Link
            to="/gallery-colors/new"
            className="inline-block mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl"
          >
            Upload First Stone Color
          </Link>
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
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          c.status === 'active'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-700 text-white'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>

                    {/* Color Group Pill */}
                    {c.color_group && (
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/70 text-white">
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

                      {/* Assigned Vendors Summary */}
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 font-medium">Pre-Selected Vendors:</span>
                        <span
                          className={`font-bold px-1.5 py-0.5 rounded ${
                            c.assigned_vendors && c.assigned_vendors.length > 0
                              ? 'bg-primary/10 text-primary'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {c.assigned_vendors?.length || 0} Vendors
                        </span>
                      </div>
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

                        <Link
                          to={`/gallery-colors/${c._id}/edit`}
                          title="Edit Stone Color on Full Page"
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>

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

          {/* Pagination */}
          <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-sm">
            <Pagination
              currentPage={currentPage}
              totalItems={colors.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[12, 24, 36, 48]}
              itemLabel="stone colors"
            />
          </div>
        </>
      )}
    </div>
  );
};
