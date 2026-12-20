import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Save,
  Package,
  Trash2,
  Upload,
  CheckCircle2,
  MapPin,
  Phone,
  Edit3,
  X,
  RefreshCw,
  Image as ImageIcon
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { useToast } from '../components/Toast';
import { PageSkeleton } from '../components/PageSkeleton';

const BUSINESS_TYPE_OPTIONS = [
  { value: 'mining', label: 'Mining / Quarry' },
  { value: 'manufacturer', label: 'Manufacturer' },
  { value: 'showroom', label: 'Showroom' },
  { value: 'trader', label: 'Trader' },
  { value: 'buyer', label: 'Buyer' },
  { value: 'transport_national', label: 'Transport (National)' },
  { value: 'transport_local', label: 'Transport (Local)' },
  { value: 'brazing', label: 'Brazing Service' },
  { value: 'abrasives_epoxy', label: 'Abrasives & Epoxy' },
  { value: 'abrasives', label: 'Abrasives' },
  { value: 'machinery_parts', label: 'Machinery Parts' },
  { value: 'machinery', label: 'Machinery' },
  { value: 'mining_equipment', label: 'Mining Equipment' },
  { value: 'heavy_mining_equipment', label: 'Heavy Mining Equipment' },
  { value: 'solar_solutions', label: 'Solar Solutions' },
  { value: 'industrial_solar', label: 'Industrial Solar' },
  { value: 'diamond_blades', label: 'Diamond Blades' },
  { value: 'blades_segments', label: 'Blades & Segments' },
  { value: 'machine_manufacturer', label: 'Machine Manufacturer' },
  { value: 'stone_machinery', label: 'Stone Machinery' },
  { value: 'powder_supplier', label: 'Powder Supplier' },
  { value: 'mineral_supplier', label: 'Mineral Supplier' },
  { value: 'customer', label: 'Customer' },
  { value: 'service_provider', label: 'Service Provider' },
  { value: 'hydro_crane', label: 'Hydro Crane' },
  { value: 'crane_service', label: 'Crane Service' },
  { value: 'machine_repairing', label: 'Machine Repairing' },
  { value: 'electrical_panel', label: 'Electrical Panel' },
  { value: 'electrical_repairing', label: 'Electrical Repairing' },
  { value: 'water_supplier', label: 'Water Supplier' },
  { value: 'ca_tax_advisor', label: 'CA / Tax Advisor' },
  { value: 'banking_loan', label: 'Banking & Loan' },
  { value: 'banking_services', label: 'Banking Services' },
  { value: 'hotel_restaurant', label: 'Hotel & Restaurant' },
  { value: 'hospitality', label: 'Hospitality' }
];

export const BusinessDetailEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [savingBiz, setSavingBiz] = useState(false);
  const [business, setBusiness] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [allColors, setAllColors] = useState<any[]>([]);

  // Business edit form
  const [bizForm, setBizForm] = useState<any>({});

  // Product edit modal state
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [prodForm, setProdForm] = useState<any>({});
  const [savingProd, setSavingProd] = useState(false);

  // Owner edit modal state
  const [editingOwnerIdx, setEditingOwnerIdx] = useState<number | null>(null);
  const [ownerForm, setOwnerForm] = useState<any>({});
  const [savingOwner, setSavingOwner] = useState(false);

  // Color search & Machine CRUD state
  const [colorSearch, setColorSearch] = useState('');
  const [newMachineName, setNewMachineName] = useState('');
  const [newMachineQty, setNewMachineQty] = useState(1);
  const [editingMachineIdx, setEditingMachineIdx] = useState<number | null>(null);
  const [editMachineName, setEditMachineName] = useState('');
  const [editMachineQty, setEditMachineQty] = useState(1);
  const [businessTypeSearch, setBusinessTypeSearch] = useState('');
  const [businessTypeOpen, setBusinessTypeOpen] = useState(false);
  const [togglingVerify, setTogglingVerify] = useState(false);
  const [deletingBiz, setDeletingBiz] = useState(false);

  const fetchDetail = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [data, colorsRes] = await Promise.all([
        superAdminService.getBusinessFullDetail(id),
        superAdminService.getGalleryColors().catch(() => [])
      ]);
      const colorList = Array.isArray(colorsRes) ? colorsRes : colorsRes?.data || [];
      setAllColors(colorList);
      setBusiness(data.business);
      setProducts(data.products || []);
      setServices(data.services || []);
      setBizForm({
        company_name: data.business.company_name || '',
        business_type: data.business.business_type || '',
        status: data.business.status || 'pending',
        is_verified: Boolean(data.business.is_verified),
        verification_status: data.business.verification_status || 'pending',
        gst_number: data.business.gst_number || '',
        iec_number: data.business.iec_number || '',
        ec_number: data.business.ec_number || '',
        phone: data.business.phone || data.business.owners?.[0]?.phone || '',
        email: data.business.email || data.business.userId?.email || '',
        website: data.business.website || '',
        established_year: data.business.established_year || '',
        monthly_capacity: data.business.monthly_capacity || '',
        capacity_unit: data.business.capacity_unit || 'Ton',
        working_times: data.business.working_times || data.business.factory_timings || '',
        premises_status: data.business.premises_status || '',
        machines: Array.isArray(data.business.machines) ? data.business.machines : [],
        granite_colors: (data.business.granite_colors || []).map((c: any) => c._id || c),
        logo: data.business.logo || '',
        cover_image: data.business.cover_image || '',
        gallery_photos: Array.isArray(data.business.gallery_photos) ? data.business.gallery_photos : [],
        owners: Array.isArray(data.business.owners) ? data.business.owners : [],
        company_details: data.business.company_details || data.business.about_business || '',
        address: {
          state: data.business.address?.state || '',
          district: data.business.address?.district || '',
          area: data.business.address?.area || '',
          full_address: data.business.address?.full_address || '',
          postal_code: data.business.address?.postal_code || '',
          google_map_location: data.business.address?.google_map_location || ''
        }
      });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to load business details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const openEditOwner = (idx: number, o: any) => {
    setEditingOwnerIdx(idx);
    setOwnerForm({
      name: o.name || '',
      designation: o.designation || '',
      phone: o.phone || '',
      whatsapp: o.whatsapp || '',
      birth_date: o.birth_date || '',
      anniversary_date: o.anniversary_date || '',
      photo: o.photo || '',
      is_primary: Boolean(o.is_primary)
    });
  };

  const handleSaveOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOwnerIdx === null || !business?._id) return;
    setSavingOwner(true);
    try {
      const currentOwners = [...(bizForm.owners || business.owners || [])];
      if (ownerForm.is_primary) {
        currentOwners.forEach((item: any, idx: number) => {
          if (idx !== editingOwnerIdx) item.is_primary = false;
        });
      }
      currentOwners[editingOwnerIdx] = { ...currentOwners[editingOwnerIdx], ...ownerForm };
      const updated = await superAdminService.updateBusinessFullDetail(business._id, { owners: currentOwners });
      setBusiness(updated);
      setBizForm((prev: any) => ({ ...prev, owners: updated.owners || currentOwners }));
      setEditingOwnerIdx(null);
      toast.success('Owner details updated successfully');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update owner');
    } finally {
      setSavingOwner(false);
    }
  };

  const handleToggleVerification = async () => {
    if (!business?._id) return;
    setTogglingVerify(true);
    try {
      const nextVerified = !business.is_verified;
      const updated = await superAdminService.verifyBusiness(business._id, {
        is_verified: nextVerified,
        verification_status: nextVerified ? 'approved' : 'rejected',
        gstVerified: nextVerified,
        documentsVerified: nextVerified
      });
      const updatedBiz = updated?.data || updated;
      setBusiness((prev: any) => ({
        ...prev,
        is_verified: nextVerified,
        verification_status: nextVerified ? 'approved' : 'rejected',
        status: nextVerified ? 'active' : prev.status,
        ...(updatedBiz && typeof updatedBiz === 'object' ? updatedBiz : {})
      }));
      setBizForm((prev: any) => ({
        ...prev,
        is_verified: nextVerified,
        verification_status: nextVerified ? 'approved' : 'rejected',
        status: nextVerified ? 'active' : prev.status
      }));
      toast.success(nextVerified ? 'Business verified & activated!' : 'Verification revoked.');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update verification status');
    } finally {
      setTogglingVerify(false);
    }
  };

  const handleDeleteBusiness = async () => {
    if (!business?._id) return;
    if (!window.confirm(`Are you sure you want to permanently delete "${business.company_name}" and all its products?`)) {
      return;
    }
    setDeletingBiz(true);
    try {
      await superAdminService.deleteBusiness(business._id);
      toast.success('Business deleted successfully');
      navigate('/businesses');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete business');
      setDeletingBiz(false);
    }
  };

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business?._id) return;
    setSavingBiz(true);
    try {
      const updated = await superAdminService.updateBusinessFullDetail(business._id, bizForm);
      setBusiness(updated);
      toast.success('Business information updated successfully');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update business');
    } finally {
      setSavingBiz(false);
    }
  };

  const openEditProduct = (p: any) => {
    setEditingProduct(p);
    setProdForm({
      name: p.name || '',
      category: p.category || '',
      price: p.price ?? p.selling_price ?? '',
      pricing_unit: p.pricing_unit || 'Sq.ft',
      status: p.status || 'active',
      availability_status: p.availability_status || 'in_stock',
      finish: p.finish || '',
      quality: p.quality || '',
      material: p.material || '',
      description: p.description || '',
      images: Array.isArray(p.images) ? [...p.images] : p.cover_image ? [p.cover_image] : []
    });
  };

  const handleDeleteProductImage = (idx: number) => {
    setProdForm((prev: any) => ({
      ...prev,
      images: prev.images.filter((_: any, i: number) => i !== idx)
    }));
  };

  const handleUploadProductImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setProdForm((prev: any) => ({
            ...prev,
            images: [...(prev.images || []), reader.result]
          }));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?._id) return;
    setSavingProd(true);
    try {
      const updated = await superAdminService.updateAdminProduct(editingProduct._id, prodForm);
      setProducts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      setEditingProduct(null);
      toast.success('Product & images updated successfully');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update product');
    } finally {
      setSavingProd(false);
    }
  };

  if (loading) {
    return <PageSkeleton variant="detail" />;
  }

  if (!business) {
    return (
      <div className="p-12 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-600">Business profile not found for this account.</p>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl border border-surface-border bg-white hover:bg-slate-50 text-slate-600"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-text-primary">{business.company_name}</h1>
              {business.is_verified && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Verified</span>
                </span>
              )}
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-primary uppercase">
                {business.business_type}
              </span>
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
              ID: {business._id} • User: {business.userId?.name || 'N/A'} ({business.userId?.mobile || business.userId?.email || 'No contact'})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleVerification}
            disabled={togglingVerify}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 disabled:opacity-50 ${
              business.is_verified
                ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{togglingVerify ? 'Updating...' : business.is_verified ? 'Revoke Verification' : 'Verify & Approve'}</span>
          </button>

          <button
            type="button"
            onClick={handleDeleteBusiness}
            disabled={deletingBiz}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition flex items-center gap-1.5 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{deletingBiz ? 'Deleting...' : 'Delete Business'}</span>
          </button>
        </div>
      </div>

      {/* Business Information Edit Form */}
      <form onSubmit={handleSaveBusiness} className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-card">
        {/* Top Cover Image Banner + Overlapping Profile Logo */}
        <div className="relative">
          <div className="h-48 sm:h-56 w-full bg-slate-100 relative overflow-hidden border-b border-surface-border">
            {bizForm.cover_image ? (
              <img src={bizForm.cover_image} alt="Cover" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 space-y-1">
                <ImageIcon className="w-8 h-8" />
                <span className="text-xs font-medium">No cover image uploaded</span>
              </div>
            )}
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <label className="cursor-pointer px-3 py-1.5 bg-white/95 hover:bg-white text-slate-800 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 border border-slate-200">
                <Upload className="w-3.5 h-3.5 text-primary" />
                <span>{bizForm.cover_image ? 'Change Cover' : 'Upload Cover'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        setBizForm((prev: any) => ({ ...prev, cover_image: reader.result }));
                      }
                    };
                    reader.readAsDataURL(file);
                    e.target.value = '';
                  }}
                />
              </label>
              {bizForm.cover_image && (
                <button
                  type="button"
                  onClick={() => setBizForm((prev: any) => ({ ...prev, cover_image: '' }))}
                  className="p-1.5 bg-red-600/95 hover:bg-red-600 text-white rounded-xl shadow-sm"
                  title="Remove cover image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Profile Logo + Save Header */}
          <div className="px-6 pb-4 pt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-surface-border bg-white">
            <div className="flex items-end gap-4 -mt-12 sm:-mt-14 relative z-10">
              <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-md bg-white overflow-hidden flex items-center justify-center shrink-0">
                {bizForm.logo ? (
                  <img src={bizForm.logo} alt="Profile Logo" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-slate-400">
                    {(bizForm.company_name || 'B')[0]}
                  </span>
                )}
              </div>
              <div className="pb-1 space-y-1.5">
                <h2 className="text-sm font-bold text-text-primary flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-primary" />
                  <span>Complete Business Information</span>
                </h2>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer px-2.5 py-1 bg-blue-50 text-primary hover:bg-blue-100 rounded-lg text-[11px] font-semibold flex items-center gap-1">
                    <Upload className="w-3 h-3" />
                    <span>{bizForm.logo ? 'Change Logo' : 'Upload Logo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setBizForm((prev: any) => ({ ...prev, logo: reader.result }));
                          }
                        };
                        reader.readAsDataURL(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {bizForm.logo && (
                    <button
                      type="button"
                      onClick={() => setBizForm((prev: any) => ({ ...prev, logo: '' }))}
                      className="px-2 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingBiz}
              className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition flex items-center justify-center space-x-1.5 disabled:opacity-50 shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingBiz ? 'Saving...' : 'Save Business Info'}</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Uniform Gallery Pictures Strip at Top */}
          <div className="space-y-2.5 pb-4 border-b border-surface-border">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-700">
                Gallery Pictures ({(bizForm.gallery_photos || []).length})
              </h3>
              <label className="cursor-pointer px-3 py-1.5 bg-blue-50 text-primary hover:bg-blue-100 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Gallery Pictures</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    files.forEach((file) => {
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setBizForm((prev: any) => ({
                            ...prev,
                            gallery_photos: [...(prev.gallery_photos || []), { url: reader.result }]
                          }));
                        }
                      };
                      reader.readAsDataURL(file);
                    });
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            {(bizForm.gallery_photos || []).length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-3">
                {(bizForm.gallery_photos || []).map((g: any, idx: number) => {
                  const url = typeof g === 'string' ? g : g?.url;
                  if (!url) return null;
                  return (
                    <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setBizForm((prev: any) => ({
                            ...prev,
                            gallery_photos: (prev.gallery_photos || []).filter((_: any, i: number) => i !== idx)
                          }))
                        }
                        className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-lg opacity-90 hover:opacity-100 shadow-xs"
                        title="Delete gallery photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No gallery pictures uploaded yet.</p>
            )}
          </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Company Name</label>
            <input
              type="text"
              value={bizForm.company_name}
              onChange={(e) => setBizForm({ ...bizForm, company_name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>
          <div className="relative">
            <label className="block font-semibold text-slate-600 mb-1">Business Type</label>
            <button
              type="button"
              onClick={() => setBusinessTypeOpen((o) => !o)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 hover:bg-white text-left flex items-center justify-between focus:outline-none focus:border-primary"
            >
              <span className="font-medium text-slate-800 truncate">
                {BUSINESS_TYPE_OPTIONS.find((opt) => opt.value === bizForm.business_type)?.label || bizForm.business_type || 'Select Business Type'}
              </span>
              <span className="text-[10px] text-slate-400 ml-2">▼</span>
            </button>
            {businessTypeOpen && (
              <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg p-2 space-y-1.5">
                <input
                  type="text"
                  placeholder="Search category / service..."
                  value={businessTypeSearch}
                  onChange={(e) => setBusinessTypeSearch(e.target.value)}
                  autoFocus
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
                />
                <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                  {BUSINESS_TYPE_OPTIONS.filter(
                    (opt) =>
                      !businessTypeSearch ||
                      opt.label.toLowerCase().includes(businessTypeSearch.toLowerCase()) ||
                      opt.value.toLowerCase().includes(businessTypeSearch.toLowerCase())
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setBizForm({ ...bizForm, business_type: opt.value });
                        setBusinessTypeOpen(false);
                        setBusinessTypeSearch('');
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between hover:bg-blue-50 ${
                        bizForm.business_type === opt.value ? 'bg-blue-50 text-primary font-bold' : 'text-slate-700'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-[10px] text-slate-400">{opt.value}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Account Status</label>
            <select
              value={bizForm.status}
              onChange={(e) => setBizForm({ ...bizForm, status: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            >
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Verification Status</label>
            <select
              value={bizForm.verification_status}
              onChange={(e) =>
                setBizForm({
                  ...bizForm,
                  verification_status: e.target.value,
                  is_verified: e.target.value === 'approved'
                })
              }
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved (Verified)</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Phone</label>
            <input
              type="text"
              value={bizForm.phone}
              onChange={(e) => setBizForm({ ...bizForm, phone: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Email</label>
            <input
              type="text"
              value={bizForm.email}
              onChange={(e) => setBizForm({ ...bizForm, email: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">GST Number</label>
            <input
              type="text"
              value={bizForm.gst_number}
              onChange={(e) => setBizForm({ ...bizForm, gst_number: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">IEC Number</label>
            <input
              type="text"
              value={bizForm.iec_number}
              onChange={(e) => setBizForm({ ...bizForm, iec_number: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">EC Number</label>
            <input
              type="text"
              value={bizForm.ec_number}
              onChange={(e) => setBizForm({ ...bizForm, ec_number: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">State</label>
            <input
              type="text"
              value={bizForm.address?.state || ''}
              onChange={(e) => setBizForm({ ...bizForm, address: { ...bizForm.address, state: e.target.value } })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">District</label>
            <input
              type="text"
              value={bizForm.address?.district || ''}
              onChange={(e) => setBizForm({ ...bizForm, address: { ...bizForm.address, district: e.target.value } })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Area / Industrial Zone</label>
            <input
              type="text"
              value={bizForm.address?.area || ''}
              onChange={(e) => setBizForm({ ...bizForm, address: { ...bizForm.address, area: e.target.value } })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-600 mb-1">Established Year</label>
            <input
              type="text"
              value={bizForm.established_year}
              onChange={(e) => setBizForm({ ...bizForm, established_year: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Monthly Capacity ({bizForm.capacity_unit || 'Ton'})</label>
            <input
              type="text"
              value={bizForm.monthly_capacity}
              onChange={(e) => setBizForm({ ...bizForm, monthly_capacity: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Working Times</label>
            <input
              type="text"
              placeholder="e.g. 9:00 AM - 6:00 PM"
              value={bizForm.working_times}
              onChange={(e) => setBizForm({ ...bizForm, working_times: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block font-semibold text-slate-600 mb-1">Full Address</label>
            <input
              type="text"
              value={bizForm.address?.full_address || ''}
              onChange={(e) => setBizForm({ ...bizForm, address: { ...bizForm.address, full_address: e.target.value } })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block font-semibold text-slate-600 mb-1">Google Map Location URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={bizForm.address?.google_map_location || ''}
                onChange={(e) => setBizForm({ ...bizForm, address: { ...bizForm.address, google_map_location: e.target.value } })}
                className="flex-1 px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
              />
              {bizForm.address?.google_map_location && (
                <a
                  href={bizForm.address.google_map_location}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 bg-blue-50 text-primary rounded-xl font-semibold flex items-center gap-1"
                >
                  <MapPin className="w-3.5 h-3.5" /> Open Map
                </a>
              )}
            </div>
          </div>

          <div className="md:col-span-3">
            <label className="block font-semibold text-slate-600 mb-1">About Business</label>
            <textarea
              rows={3}
              value={bizForm.company_details}
              onChange={(e) => setBizForm({ ...bizForm, company_details: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Granite / Gallery Colors (Only for stone business types that have color selection) */}
        {(['mining', 'manufacturer', 'showroom', 'trader'].includes(business.business_type) || (business.granite_colors?.length > 0)) && (
        <div className="pt-3 border-t border-surface-border space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-slate-700">
              Granite / Stone Gallery Colors ({(bizForm.granite_colors || []).length} selected)
            </h3>
            <input
              type="text"
              placeholder="Search colors in real time..."
              value={colorSearch}
              onChange={(e) => setColorSearch(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-primary w-full sm:w-64"
            />
          </div>
          {allColors.length > 0 ? (
            <div className="flex flex-wrap gap-2.5">
              {allColors
                .filter((c: any) => !colorSearch || (c.name || '').toLowerCase().includes(colorSearch.toLowerCase()))
                .map((c: any) => {
                const selected = (bizForm.granite_colors || []).includes(c._id);
                return (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => {
                      setBizForm((prev: any) => {
                        const current = prev.granite_colors || [];
                        return {
                          ...prev,
                          granite_colors: selected
                            ? current.filter((id: string) => id !== c._id)
                            : [...current, c._id]
                        };
                      });
                    }}
                    className={`flex items-center gap-2 p-2 rounded-xl text-xs border transition-all ${
                      selected
                        ? 'bg-blue-50 border-primary text-primary font-bold shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {c.image && (
                      <img src={c.image} alt={c.name} className="w-7 h-7 rounded-lg object-cover border border-slate-200" />
                    )}
                    <span>{c.name}</span>
                    {selected && <CheckCircle2 className="w-3.5 h-3.5 text-primary" />}
                  </button>
                );
              })}
            </div>
          ) : business.granite_colors?.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {business.granite_colors.map((c: any, i: number) => (
                <div key={c._id || i} className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                  {c.image && (
                    <img src={c.image} alt={c.name} className="w-8 h-8 rounded-lg object-cover border border-slate-200" />
                  )}
                  <span className="font-semibold text-slate-800">{c.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No gallery colors available.</p>
          )}
        </div>
        )}

        {/* Machines & Equipment (Add / Edit / Delete) */}
        <div className="pt-3 border-t border-surface-border space-y-3">
          <h3 className="text-xs font-bold text-slate-700">Machines & Equipment ({(bizForm.machines || []).length})</h3>
          <div className="flex flex-wrap gap-2 items-center">
            <input
              type="text"
              placeholder="Machine name (e.g. Gangsaw, Multicutter)"
              value={newMachineName}
              onChange={(e) => setNewMachineName(e.target.value)}
              className="flex-1 min-w-[180px] px-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
            />
            <input
              type="number"
              min={1}
              value={newMachineQty}
              onChange={(e) => setNewMachineQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 px-3 py-1.5 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
              placeholder="Qty"
            />
            <button
              type="button"
              onClick={() => {
                if (!newMachineName.trim()) return;
                setBizForm((prev: any) => ({
                  ...prev,
                  machines: [...(prev.machines || []), { name: newMachineName.trim(), quantity: newMachineQty }]
                }));
                setNewMachineName('');
                setNewMachineQty(1);
              }}
              className="px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-semibold"
            >
              + Add Machine
            </button>
          </div>

          {(bizForm.machines || []).length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {(bizForm.machines || []).map((m: any, i: number) => (
                <div key={i} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center justify-between gap-2">
                  {editingMachineIdx === i ? (
                    <div className="flex items-center gap-1.5 flex-1">
                      <input
                        type="text"
                        value={editMachineName}
                        onChange={(e) => setEditMachineName(e.target.value)}
                        className="flex-1 px-2 py-1 border border-slate-200 rounded-lg text-xs bg-white"
                      />
                      <input
                        type="number"
                        min={1}
                        value={editMachineQty}
                        onChange={(e) => setEditMachineQty(Math.max(1, Number(e.target.value) || 1))}
                        className="w-14 px-2 py-1 border border-slate-200 rounded-lg text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setBizForm((prev: any) => {
                            const updated = [...(prev.machines || [])];
                            updated[i] = { ...updated[i], name: editMachineName.trim() || 'Machine', quantity: editMachineQty };
                            return { ...prev, machines: updated };
                          });
                          setEditingMachineIdx(null);
                        }}
                        className="px-2 py-1 bg-primary text-white rounded-lg text-[11px] font-semibold"
                      >
                        Done
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="font-semibold text-slate-800 truncate">{m.name || m.machine_name || 'Machine'}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-lg font-bold text-primary">
                          Qty: {m.quantity || m.qty || 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMachineIdx(i);
                            setEditMachineName(m.name || m.machine_name || '');
                            setEditMachineQty(m.quantity || m.qty || 1);
                          }}
                          className="p-1 text-slate-500 hover:text-primary rounded-lg"
                          title="Edit machine"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setBizForm((prev: any) => ({
                              ...prev,
                              machines: (prev.machines || []).filter((_: any, idx: number) => idx !== i)
                            }));
                          }}
                          className="p-1 text-red-500 hover:text-red-700 rounded-lg"
                          title="Delete machine"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Owners */}
        {(bizForm.owners?.length > 0 || business.owners?.length > 0) && (
          <div className="pt-3 border-t border-surface-border">
            <h3 className="text-xs font-bold text-slate-700 mb-2">Owners / Contacts ({(bizForm.owners || business.owners).length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(bizForm.owners || business.owners).map((o: any, i: number) => (
                <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-start gap-3">
                  {o.photo ? (
                    <img src={o.photo} alt={o.name} className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-slate-200 flex items-center justify-center font-bold text-slate-500 shrink-0">
                      {(o.name || 'O')[0]}
                    </div>
                  )}
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-slate-800">{o.name || 'Owner'}</p>
                      <div className="flex items-center gap-1.5">
                        {o.is_primary && (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-primary rounded-full">Primary</span>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditOwner(i, o)}
                          className="p-1 text-slate-500 hover:text-primary hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition"
                          title="Edit Owner"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-500">{o.designation || 'Director'}</p>
                    <div className="grid grid-cols-2 gap-1 pt-1 text-[11px] text-slate-600">
                      <p className="flex items-center gap-1"><Phone className="w-3 h-3" /> {o.phone || 'N/A'}</p>
                      <p>WA: {o.whatsapp || 'N/A'}</p>
                      <p>DOB: {o.birth_date || '—'}</p>
                      <p>Anniv: {o.anniversary_date || '—'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </form>

      {/* Product Catalog Section */}
      <div className="bg-white rounded-2xl border border-surface-border p-6 shadow-card space-y-4">
        <div className="flex items-center justify-between border-b border-surface-border pb-3">
          <h2 className="text-sm font-bold text-text-primary flex items-center space-x-2">
            <Package className="w-4 h-4 text-primary" />
            <span>Business Catalog ({products.length + services.length} Items)</span>
          </h2>
        </div>

        {products.length === 0 && services.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">No products or services uploaded by this business yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => {
              const img = p.cover_image || p.images?.[0];
              return (
                <div key={p._id} className="border border-surface-border rounded-2xl overflow-hidden bg-slate-50/50 flex flex-col">
                  <div className="h-40 bg-slate-200 relative">
                    {img ? (
                      <img src={img} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                    )}
                    <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 text-slate-700">
                      {p.images?.length || 0} photos
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{p.name}</h4>
                      <p className="text-[11px] text-slate-500">{p.category || 'Stone Product'}</p>
                      <p className="text-xs font-bold text-primary mt-1">
                        ₹{p.price || p.selling_price || p.priceRange?.min || 0} / {p.pricing_unit || 'Sq.ft'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditProduct(p)}
                      className="w-full py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Product & Images</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Owner Modal */}
      {editingOwnerIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveOwner}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <h3 className="text-sm font-bold text-text-primary">Edit Owner Details</h3>
              <button type="button" onClick={() => setEditingOwnerIdx(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  value={ownerForm.name}
                  onChange={(e) => setOwnerForm({ ...ownerForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Designation</label>
                <input
                  type="text"
                  value={ownerForm.designation}
                  onChange={(e) => setOwnerForm({ ...ownerForm, designation: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={ownerForm.phone}
                  onChange={(e) => setOwnerForm({ ...ownerForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={ownerForm.whatsapp}
                  onChange={(e) => setOwnerForm({ ...ownerForm, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Birth Date (DD/MM/YYYY)</label>
                <input
                  type="text"
                  placeholder="DD/MM/YYYY"
                  value={ownerForm.birth_date}
                  onChange={(e) => setOwnerForm({ ...ownerForm, birth_date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Anniversary Date (DD/MM/YYYY)</label>
                <input
                  type="text"
                  placeholder="DD/MM/YYYY"
                  value={ownerForm.anniversary_date}
                  onChange={(e) => setOwnerForm({ ...ownerForm, anniversary_date: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="owner_is_primary"
                  checked={ownerForm.is_primary}
                  onChange={(e) => setOwnerForm({ ...ownerForm, is_primary: e.target.checked })}
                  className="rounded border-slate-300"
                />
                <label htmlFor="owner_is_primary" className="font-semibold text-slate-700">Primary Owner</label>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-surface-border">
              <button
                type="button"
                onClick={() => setEditingOwnerIdx(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingOwner}
                className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-blue-700 disabled:opacity-50"
              >
                {savingOwner ? 'Saving...' : 'Save Owner'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Product & Images Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <h3 className="text-sm font-bold text-text-primary">Edit Product & Manage Images</h3>
              <button type="button" onClick={() => setEditingProduct(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Product Name</label>
                <input
                  type="text"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Category</label>
                <input
                  type="text"
                  value={prodForm.category}
                  onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Price (₹)</label>
                <input
                  type="number"
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Pricing Unit</label>
                <input
                  type="text"
                  value={prodForm.pricing_unit}
                  onChange={(e) => setProdForm({ ...prodForm, pricing_unit: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Status</label>
                <select
                  value={prodForm.status}
                  onChange={(e) => setProdForm({ ...prodForm, status: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Material / Finish</label>
                <input
                  type="text"
                  value={prodForm.finish}
                  onChange={(e) => setProdForm({ ...prodForm, finish: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            {/* Product Images Manager */}
            <div className="space-y-2 pt-2 border-t border-surface-border">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">Product Images ({prodForm.images?.length || 0})</label>
                <label className="cursor-pointer px-3 py-1.5 bg-blue-50 text-primary hover:bg-blue-100 rounded-xl text-xs font-semibold flex items-center space-x-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload New Images</span>
                  <input type="file" accept="image/*" multiple onChange={handleUploadProductImages} className="hidden" />
                </label>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {(prodForm.images || []).map((img: string, idx: number) => (
                  <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-200 h-24 bg-slate-100">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleDeleteProductImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-lg opacity-90 hover:opacity-100"
                      title="Delete image"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-surface-border">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProd}
                className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-blue-700 disabled:opacity-50"
              >
                {savingProd ? 'Saving...' : 'Save Product Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
