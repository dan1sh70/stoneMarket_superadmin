import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Palette,
  Upload,
  Building2,
  Plus,
  Trash2,
  Save,
  CheckCircle2
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { useToast } from '../components/Toast';

interface AssignedVendorItem {
  vendor_id: any;
  regions: string[];
  is_active: boolean;
}

export const GalleryColorFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id && id !== 'new');
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    color_group: 'Black',
    origin: 'Rajasthan, India',
    description: '',
    image: '',
    sort_order: 0,
    status: 'active' as 'active' | 'inactive',
    assigned_vendors: [] as AssignedVendorItem[]
  });

  const [vendorCandidates, setVendorCandidates] = useState<any[]>([]);
  const [selectedCandidateVendorId, setSelectedCandidateVendorId] = useState('');
  const [candidateRegionInput, setCandidateRegionInput] = useState('All India');
  const [vendorSearch, setVendorSearch] = useState('');
  const [vendorStateFilter, setVendorStateFilter] = useState('');
  const [vendorDistrictFilter, setVendorDistrictFilter] = useState('');
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const candidatesRes = await superAdminService.getGalleryVendorCandidates().catch(() => []);
        setVendorCandidates(Array.isArray(candidatesRes) ? candidatesRes : candidatesRes?.data || []);

        if (isEdit && id) {
          const colorsRes = await superAdminService.getGalleryColors();
          const list = Array.isArray(colorsRes) ? colorsRes : colorsRes?.data || [];
          const item = list.find((c: any) => c._id === id);

          if (item) {
            setFormData({
              name: item.name || '',
              color_group: item.color_group || 'Black',
              origin: item.origin || 'India',
              description: item.description || '',
              image: item.image || '',
              sort_order: item.sort_order || 0,
              status: item.status || 'active',
              assigned_vendors: Array.isArray(item.assigned_vendors) ? item.assigned_vendors : []
            });
            setPreviewImage(item.image);
          } else {
            toast.error('Stone color not found');
            navigate('/gallery-colors');
          }
        }
      } catch (err: any) {
        toast.error('Failed to load stone color details');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, isEdit]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPG, PNG, WEBP)');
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

  const handleAddVendor = () => {
    if (!selectedCandidateVendorId) return;
    const vendorObj = vendorCandidates.find((v) => v._id === selectedCandidateVendorId);
    if (!vendorObj) return;

    if (formData.assigned_vendors.some((a) => (a.vendor_id?._id || a.vendor_id) === selectedCandidateVendorId)) {
      toast.warning('This vendor is already pre-selected.');
      return;
    }

    const regionsList = candidateRegionInput
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const newAssignment: AssignedVendorItem = {
      vendor_id: vendorObj,
      regions: regionsList.length > 0 ? regionsList : ['All India'],
      is_active: true
    };

    setFormData((prev) => ({
      ...prev,
      assigned_vendors: [...prev.assigned_vendors, newAssignment]
    }));
    setSelectedCandidateVendorId('');
    setCandidateRegionInput('All India');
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
    if (!formData.name.trim()) {
      toast.error('Stone color name is required');
      return;
    }
    if (!formData.image.trim()) {
      toast.error('Please upload an image sample for this stone variety');
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && id) {
        await superAdminService.updateGalleryColor(id, formData);
        toast.success('Stone color updated successfully');
      } else {
        await superAdminService.createGalleryColor(formData);
        toast.success('Stone color created successfully');
      }
      navigate('/gallery-colors');
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to save stone color');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-surface-border p-12 text-center text-xs text-text-secondary">
        Loading stone color editor...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            to="/gallery-colors"
            className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-text-primary tracking-tight">
              {isEdit ? `Edit Stone Variety: ${formData.name}` : 'New Stone Gallery Variety'}
            </h1>
            <p className="text-xs text-text-secondary mt-0.5">
              Configure stone sample image, origins, and pre-selected vendors for direct buyer inquiries.
            </p>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center space-x-1.5 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Stone'}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Stone Specifications Card */}
        <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm space-y-5">
          <h2 className="text-sm font-bold text-text-primary pb-3 border-b border-surface-border flex items-center gap-2">
            <Palette className="w-4 h-4 text-primary" />
            <span>Stone Specifications & Sample Photo</span>
          </h2>

          {/* Image Upload Box */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5">
              Stone Texture Sample Image <span className="text-rose-500">*</span>
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-primary rounded-2xl p-6 text-center cursor-pointer bg-slate-50/70 hover:bg-slate-100/50 transition-all flex flex-col items-center justify-center relative overflow-hidden group min-h-[160px]"
            >
              {previewImage ? (
                <div className="relative w-full h-48 rounded-xl overflow-hidden">
                  <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-semibold transition-opacity">
                    Click to replace photo
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-text-primary">Click to select image file from computer</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Supports JPG, PNG, WEBP (Uploaded directly to Cloudflare R2)</p>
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

          {/* Name & Color Group */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">
                Stone Variety Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Black Galaxy, Lakha Red"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Color Group</label>
              <select
                value={formData.color_group}
                onChange={(e) => setFormData({ ...formData, color_group: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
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

          {/* Quarry Origin & Sort Order */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-text-primary mb-1">Quarry Origin</label>
              <input
                type="text"
                placeholder="e.g. Chimakurthy, Andhra Pradesh"
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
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

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">Description / Key Features</label>
            <textarea
              rows={3}
              placeholder="Granular texture, gold specks, typical applications, and hardness..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary focus:bg-white"
            />
          </div>

          {/* Visibility Status */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">Visibility Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
            >
              <option value="active">Active (Visible in Gallery & App)</option>
              <option value="inactive">Inactive (Hidden)</option>
            </select>
          </div>
        </div>

        {/* Pre-Selected Vendors & Region Allocation Card */}
        <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-surface-border">
            <div>
              <h2 className="text-sm font-bold text-text-primary flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                <span>Pre-Selected Vendors for Direct Buyer Inquiries</span>
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                When a buyer submits an inquiry for this stone, it will be sent to all pre-selected vendors matching the buyer's region.
              </p>
            </div>
            <span className="text-xs font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
              {formData.assigned_vendors.length} Vendors Assigned
            </span>
          </div>

          {/* Vendor Filters & Assignment Input Row */}
          {(() => {
            const getVendorName = (v: any) => v.company_name || v.business_name || v.businessName || 'Unnamed Vendor';
            const getVendorType = (v: any) => v.business_type || v.category || 'Vendor';

            const uniqueStates = Array.from(new Set(vendorCandidates.map((v) => v.address?.state).filter(Boolean))).sort();
            const uniqueDistricts = Array.from(
              new Set(
                vendorCandidates
                  .filter((v) => !vendorStateFilter || v.address?.state === vendorStateFilter)
                  .map((v) => v.address?.district)
                  .filter(Boolean)
              )
            ).sort();
            const uniqueCategories = Array.from(new Set(vendorCandidates.map((v) => getVendorType(v)).filter(Boolean))).sort();

            const filteredVendors = vendorCandidates.filter((v) => {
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

                {/* Vendor Assignment Input Row */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="md:col-span-6">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Select Registered Vendor ({filteredVendors.length} matching)
                    </label>
                    <select
                      value={selectedCandidateVendorId}
                      onChange={(e) => setSelectedCandidateVendorId(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-primary"
                    >
                      <option value="">-- Choose Vendor to Assign --</option>
                      {filteredVendors.map((v) => (
                        <option key={v._id} value={v._id}>
                          {getVendorName(v)} ({getVendorType(v)}) - {v.address?.district ? `${v.address.district}, ` : ''}{v.address?.state || 'India'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-4">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Applicable Regions / States</label>
                    <input
                      type="text"
                      placeholder="e.g. Rajasthan, Gujarat, All India"
                      value={candidateRegionInput}
                      onChange={(e) => setCandidateRegionInput(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="md:col-span-2 flex items-end">
                    <button
                      type="button"
                      onClick={handleAddVendor}
                      disabled={!selectedCandidateVendorId}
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

          {/* List of Pre-Selected Vendors */}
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
                            className="text-[10px] font-semibold bg-white text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded"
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
              No vendors assigned yet. Inquiries will auto-fallback to verified manufacturers of this stone in that state.
            </p>
          )}
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <Link
            to="/gallery-colors"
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
            <span>{submitting ? 'Saving...' : isEdit ? 'Update Stone Variety' : 'Add to Gallery'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
