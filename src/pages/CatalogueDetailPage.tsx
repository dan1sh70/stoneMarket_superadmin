import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Package,
  Building2,
  Tag,
  DollarSign,
  Layers,
  MapPin,
  CheckCircle,
  XCircle,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Eye,
  FileText,
  Boxes,
  Truck,
  Wrench,
  Info
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { useToast } from '../components/Toast';

export const CatalogueDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [listing, setListing] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  const loadListing = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await superAdminService.getListingById(id);
      setListing(data);
      if (data?.cover_image) {
        setActiveImage(data.cover_image);
      } else if (Array.isArray(data?.images) && data.images.length > 0) {
        setActiveImage(data.images[0]);
      }
    } catch (err: any) {
      console.error('Failed to load listing details', err);
      error(err?.response?.data?.message || 'Could not load listing details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadListing();
  }, [id]);

  const handleStatusToggle = async () => {
    if (!listing || !id) return;
    const nextStatus = listing.status === 'active' ? 'inactive' : 'active';
    setIsUpdating(true);
    try {
      await superAdminService.updateListingStatus(id, nextStatus);
      success(`Listing status changed to ${nextStatus}`);
      setListing({ ...listing, status: nextStatus });
    } catch (err: any) {
      error(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to permanently delete this listing?')) return;
    try {
      await superAdminService.deleteListing(id);
      success('Listing deleted successfully');
      navigate('/catalogue');
    } catch (err: any) {
      error(err?.response?.data?.message || 'Delete operation failed');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-text-secondary font-medium">Loading listing details...</p>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => navigate('/catalogue')}
          className="text-xs font-semibold text-slate-600 hover:text-primary flex items-center space-x-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalogue</span>
        </button>
        <div className="bg-white p-8 rounded-2xl border border-surface-border text-center">
          <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h2 className="text-sm font-bold text-slate-800">Listing Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            The catalogue listing you requested does not exist or has been removed.
          </p>
        </div>
      </div>
    );
  }

  const allImages: string[] = [];
  if (listing.cover_image && !allImages.includes(listing.cover_image)) {
    allImages.push(listing.cover_image);
  }
  if (Array.isArray(listing.images)) {
    listing.images.forEach((img: string) => {
      if (img && !allImages.includes(img)) allImages.push(img);
    });
  }
  if (Array.isArray(listing.equipment_images)) {
    listing.equipment_images.forEach((img: string) => {
      if (img && !allImages.includes(img)) allImages.push(img);
    });
  }

  const price = listing.selling_price || listing.price || 0;
  const vendor = listing.vendorId || listing.businessProfileId;
  const vendorName = vendor?.company_name || vendor?.businessName || vendor?.name || 'Enterprise Vendor';

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/catalogue')}
            className="p-2 bg-white border border-surface-border rounded-xl text-slate-600 hover:text-primary transition-all shadow-sm"
            title="Back to Catalogue"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase tracking-wider">
                {(listing.business_type || 'industrial').replace(/_/g, ' ')}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  listing.status === 'active'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {listing.status || 'draft'}
              </span>
              {listing.stock_status && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 capitalize">
                  {listing.stock_status.replace(/_/g, ' ')}
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-text-primary tracking-tight mt-1">{listing.name}</h1>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleStatusToggle}
            disabled={isUpdating}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center space-x-1.5 ${
              listing.status === 'active'
                ? 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                : 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {listing.status === 'active' ? (
              <>
                <XCircle className="w-3.5 h-3.5" />
                <span>Deactivate</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Activate</span>
              </>
            )}
          </button>
          <button
            onClick={handleDelete}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors flex items-center space-x-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Visuals & Core Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Image Gallery & Quick Meta */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-card">
            {/* Primary Image Display */}
            <div className="w-full aspect-square bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center border border-slate-200/80">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={listing.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-6">
                  <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">No Image Available</p>
                </div>
              )}
            </div>

            {/* Thumbnail Carousel / Grid */}
            {allImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2 mt-3">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      activeImage === img ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-slate-300'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pricing & Commercial Card */}
          <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-card space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <DollarSign className="w-3.5 h-3.5 text-primary" />
              <span>Commercial Terms</span>
            </h3>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-[11px] text-slate-500 font-medium">Selling Price / Unit</div>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                {price > 0 ? `₹${price.toLocaleString('en-IN')}` : 'Request for Quote'}
                {listing.pricing_unit && <span className="text-xs font-normal text-slate-500 ml-1">/ {listing.pricing_unit}</span>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-slate-50/70 rounded-lg">
                <span className="text-[11px] text-slate-400 block">Min. Order Qty</span>
                <span className="font-semibold text-slate-800">
                  {listing.min_order_quantity || 1} {listing.quantity_unit || listing.pricing_unit || 'Units'}
                </span>
              </div>
              <div className="p-2.5 bg-slate-50/70 rounded-lg">
                <span className="text-[11px] text-slate-400 block">Available Stock</span>
                <span className="font-semibold text-slate-800">
                  {listing.available_stock ?? listing.stock ?? 'N/A'} {listing.stock_unit || ''}
                </span>
              </div>
            </div>
          </div>

          {/* Associated Enterprise / Vendor Card */}
          <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-card space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <Building2 className="w-3.5 h-3.5 text-primary" />
              <span>Vendor & Origin</span>
            </h3>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div>
                <p className="font-bold text-slate-900 text-sm">{vendorName}</p>
                {vendor?.business_type && (
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                    {vendor.business_type.replace(/_/g, ' ')}
                  </p>
                )}
              </div>
              {vendor?.gst_number && (
                <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                  <span className="text-slate-500 text-[11px]">GSTIN:</span>
                  <span className="font-mono font-bold text-slate-800">{vendor.gst_number}</span>
                </div>
              )}
              {vendor?.phone && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-[11px]">Contact:</span>
                  <span className="font-medium text-slate-800">{vendor.phone}</span>
                </div>
              )}
              {vendor?.email && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-[11px]">Email:</span>
                  <span className="font-medium text-slate-800 truncate max-w-[180px]">{vendor.email}</span>
                </div>
              )}
              {listing.dispatch_location && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-[11px]">Dispatch From:</span>
                  <span className="font-medium text-slate-800">{listing.dispatch_location}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Full Specifications & Attributes */}
        <div className="lg:col-span-7 space-y-4">
          {/* Overview & Description */}
          <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-card space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <Info className="w-3.5 h-3.5 text-primary" />
              <span>Listing Summary</span>
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
              {listing.description || listing.short_description || 'No detailed description provided by the vendor.'}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <span className="text-[11px] text-slate-400 block">SKU Code</span>
                <span className="font-mono font-bold text-slate-800">{listing.sku || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Category</span>
                <span className="font-semibold text-slate-800">{listing.category || 'General'}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Subcategory</span>
                <span className="font-semibold text-slate-800">{listing.subcategory || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Country of Origin</span>
                <span className="font-semibold text-slate-800">{listing.country_of_origin || 'India'}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Listing Views</span>
                <span className="font-semibold text-slate-800">{listing.views || 0}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Inquiries Received</span>
                <span className="font-semibold text-slate-800">{listing.inquiry_count || 0}</span>
              </div>
            </div>
          </div>

          {/* Dynamic Technical Specifications Table */}
          <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-card space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5 text-primary" />
              <span>Technical & Domain Specifications</span>
            </h3>

            {/* Structured Specifications Grid */}
            <div className="divide-y divide-slate-100 text-xs">
              {/* Natural Stone & Mining Fields */}
              {listing.graniteColors && listing.graniteColors.length > 0 && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Stone Colors</span>
                  <span className="font-semibold text-slate-800">{listing.graniteColors.join(', ')}</span>
                </div>
              )}
              {listing.miningLocation && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Mining / Quarry Location</span>
                  <span className="font-semibold text-slate-800">{listing.miningLocation}</span>
                </div>
              )}
              {listing.thickness && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Thickness</span>
                  <span className="font-semibold text-slate-800">{listing.thickness}</span>
                </div>
              )}
              {listing.finish && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Surface Finish</span>
                  <span className="font-semibold text-slate-800">{listing.finish}</span>
                </div>
              )}
              {listing.quality && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Quality Grade</span>
                  <span className="font-semibold text-slate-800">{listing.quality}</span>
                </div>
              )}

              {/* Diamond Blades Fields */}
              {listing.blade_diameter_mm && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Blade Diameter</span>
                  <span className="font-semibold text-slate-800">{listing.blade_diameter_mm} mm</span>
                </div>
              )}
              {listing.bore_diameter_mm && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Bore Diameter</span>
                  <span className="font-semibold text-slate-800">{listing.bore_diameter_mm} mm</span>
                </div>
              )}
              {listing.cutting_method && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Cutting Method</span>
                  <span className="font-semibold text-slate-800">{listing.cutting_method}</span>
                </div>
              )}

              {/* Machinery & Heavy Equipment */}
              {listing.brand_name && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Brand / Manufacturer</span>
                  <span className="font-semibold text-slate-800">{listing.brand_name}</span>
                </div>
              )}
              {listing.model_number && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Model Number</span>
                  <span className="font-semibold text-slate-800">{listing.model_number}</span>
                </div>
              )}
              {listing.connected_power_hp && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Connected Power</span>
                  <span className="font-semibold text-slate-800">{listing.connected_power_hp} HP</span>
                </div>
              )}
              {listing.production_capacity && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Production Capacity</span>
                  <span className="font-semibold text-slate-800">{listing.production_capacity}</span>
                </div>
              )}
              {listing.equipment_condition && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Condition</span>
                  <span className="font-semibold text-slate-800">{listing.equipment_condition}</span>
                </div>
              )}

              {/* Mineral & Powder Supplier */}
              {listing.chemical_name && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Chemical Formula / Name</span>
                  <span className="font-semibold text-slate-800">{listing.chemical_name}</span>
                </div>
              )}
              {listing.mesh_size && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Mesh Size</span>
                  <span className="font-semibold text-slate-800">{listing.mesh_size}</span>
                </div>
              )}
              {listing.whiteness_percentage && (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500 font-medium">Whiteness</span>
                  <span className="font-semibold text-slate-800">{listing.whiteness_percentage}%</span>
                </div>
              )}

              {/* Key/Value Specifications Array */}
              {Array.isArray(listing.specifications) &&
                listing.specifications.map((spec: any, idx: number) => (
                  <div key={idx} className="py-2.5 flex justify-between">
                    <span className="text-slate-500 font-medium">{spec.key}</span>
                    <span className="font-semibold text-slate-800">{spec.value}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Logistics, Services & Guarantees */}
          <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-card space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <Truck className="w-3.5 h-3.5 text-primary" />
              <span>Logistics & Warranties</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[11px] text-slate-400 block">Delivery Available</span>
                <span className="font-bold text-slate-800">
                  {listing.delivery_available ? 'Yes, Available' : 'Not Included'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[11px] text-slate-400 block">Installation</span>
                <span className="font-bold text-slate-800">
                  {listing.installation_available ? 'Available' : 'Buyer Scope'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-[11px] text-slate-400 block">Warranty</span>
                <span className="font-bold text-slate-800">
                  {listing.warranty_guarantee || 'Manufacturer Terms'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
