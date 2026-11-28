import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  ChevronDown,
  ChevronRight,
  Upload,
  Image as ImageIcon,
  Edit2
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { Pagination } from '../components/Pagination';
import { useToast } from '../components/Toast';

export const LocationManagementPage: React.FC = () => {
  const toast = useToast();
  const [locations, setLocations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedState, setExpandedState] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Modals state
  const [showStateModal, setShowStateModal] = useState(false);
  const [editingStateId, setEditingStateId] = useState<string | null>(null);
  const [stateName, setStateName] = useState('');
  const [stateImage, setStateImage] = useState('');
  const [statePreviewImage, setStatePreviewImage] = useState<string | null>(null);

  const [showDistrictModal, setShowDistrictModal] = useState(false);
  const [editingDistrictId, setEditingDistrictId] = useState<string | null>(null);
  const [targetStateId, setTargetStateId] = useState<string | null>(null);
  const [districtName, setDistrictName] = useState('');
  const [districtAreaName, setDistrictAreaName] = useState('');
  const [districtPincode, setDistrictPincode] = useState('');
  const [districtImage, setDistrictImage] = useState('');
  const [districtPreviewImage, setDistrictPreviewImage] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const stateFileInputRef = useRef<HTMLInputElement>(null);
  const districtFileInputRef = useRef<HTMLInputElement>(null);

  const loadLocations = async () => {
    setIsLoading(true);
    try {
      const res = await superAdminService.getLocations();
      const list = Array.isArray(res) ? res : [];
      setLocations(list);
      if (list.length > 0 && !expandedState) {
        setExpandedState(list[0]._id);
      }
    } catch (err) {
      toast.error('Failed to load geographic locations.');
      console.error('Failed to load locations', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLocations();
  }, []);

  const handleStateImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.warning('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.warning('Image exceeds 20MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setStatePreviewImage(base64);
      setStateImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleDistrictImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.warning('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.warning('Image exceeds 20MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setDistrictPreviewImage(base64);
      setDistrictImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const openAddStateModal = () => {
    setEditingStateId(null);
    setStateName('');
    setStateImage('');
    setStatePreviewImage(null);
    setShowStateModal(true);
  };

  const openEditStateModal = (st: any) => {
    setEditingStateId(st._id);
    setStateName(st.name || '');
    setStateImage(st.image || '');
    setStatePreviewImage(st.image || null);
    setShowStateModal(true);
  };

  const handleSaveState = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stateName.trim()) {
      toast.warning('State name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingStateId) {
        await superAdminService.updateState(editingStateId, {
          name: stateName.trim(),
          image: stateImage
        });
        toast.success(`State "${stateName}" updated successfully.`);
      } else {
        await superAdminService.createState({
          name: stateName.trim(),
          image: stateImage
        });
        toast.success(`State "${stateName}" created with photo.`);
      }
      setShowStateModal(false);
      loadLocations();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save state location.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openAddDistrictModal = (stateId: string) => {
    setTargetStateId(stateId);
    setEditingDistrictId(null);
    setDistrictName('');
    setDistrictAreaName('');
    setDistrictPincode('');
    setDistrictImage('');
    setDistrictPreviewImage(null);
    setShowDistrictModal(true);
  };

  const openEditDistrictModal = (stateId: string, d: any) => {
    setTargetStateId(stateId);
    setEditingDistrictId(d._id);
    setDistrictName(d.name || '');
    setDistrictAreaName(d.areas?.[0]?.name || '');
    setDistrictPincode(d.areas?.[0]?.pincode || '');
    setDistrictImage(d.image || '');
    setDistrictPreviewImage(d.image || null);
    setShowDistrictModal(true);
  };

  const handleSaveDistrict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStateId) return;
    if (!districtName.trim()) {
      toast.warning('District name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingDistrictId) {
        await superAdminService.updateDistrict(targetStateId, editingDistrictId, {
          districtName: districtName.trim(),
          image: districtImage
        });
        toast.success(`District "${districtName}" updated successfully.`);
      } else {
        await superAdminService.addDistrictToState(targetStateId, {
          districtName: districtName.trim(),
          areaName: districtAreaName.trim() || undefined,
          pincode: districtPincode.trim() || undefined,
          image: districtImage
        });
        toast.success(`District "${districtName}" created with photo.`);
      }
      setShowDistrictModal(false);
      loadLocations();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save district.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDistrict = async (stateId: string, districtId: string, distName: string) => {
    if (!window.confirm(`Delete district "${distName}" from state?`)) return;
    try {
      await superAdminService.deleteDistrict(stateId, districtId);
      toast.success(`District "${distName}" removed.`);
      loadLocations();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete district.');
    }
  };

  const handleDeleteState = async (stateId: string, stateName: string) => {
    if (!window.confirm(`Delete state territory "${stateName}" and all associated districts?`)) return;
    try {
      await superAdminService.deleteState(stateId);
      toast.success(`State "${stateName}" removed.`);
      loadLocations();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed.');
    }
  };

  const filteredLocations = locations.filter((st) => {
    if (!search) return true;
    const term = search.toLowerCase();
    const stateMatch = st.name?.toLowerCase().includes(term);
    const districtMatch = st.districts?.some((d: any) => d.name?.toLowerCase().includes(term));
    return stateMatch || districtMatch;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-text-primary tracking-tight">Location Management</h1>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {locations.length} States in DB
            </span>
          </div>
          <p className="text-xs text-text-secondary mt-0.5">
            Geographic stone hubs, states, mining belts, and district industrial clusters with local cover images.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={openAddStateModal}
            className="px-3.5 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add State</span>
          </button>
          <button
            onClick={loadLocations}
            className="p-2 border border-surface-border bg-white rounded-xl text-slate-600 hover:text-primary transition-all shadow-sm"
            title="Refresh from DB"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-sm flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search state, district, or industrial cluster..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-surface-border rounded-xl focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white"
          />
        </div>
      </div>

      {/* State & District Accordion / Cards */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="bg-white p-16 rounded-2xl border border-surface-border text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading geographic master records from database...
          </div>
        ) : filteredLocations.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-surface-border text-center text-slate-400 text-xs">
            <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-text-primary text-sm">No geographic locations found in database</p>
            <p className="text-slate-400 text-xs mt-1">Click "Add State" above to create one.</p>
          </div>
        ) : (
          filteredLocations
            .slice((currentPage - 1) * pageSize, currentPage * pageSize)
            .map((st) => {
              const isExpanded = expandedState === st._id;
              const districtCount = st.districts?.length || 0;

              return (
                <div
                  key={st._id}
                  className="bg-white rounded-2xl border border-surface-border shadow-sm overflow-hidden"
                >
                  {/* State Header Card */}
                  <div
                    className="p-4 sm:p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 transition-colors"
                    onClick={() => setExpandedState(isExpanded ? null : st._id)}
                  >
                    <div className="flex items-center space-x-3.5">
                      {st.image ? (
                        <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0 border border-surface-border shadow-sm">
                          <img src={st.image} alt={st.name} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="p-3 bg-blue-50 text-primary rounded-xl flex-shrink-0">
                          <MapPin className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-sm font-bold text-text-primary">{st.name}</h3>
                        <p className="text-xs text-text-secondary mt-0.5">
                          {districtCount} Industrial Districts & Mining Belts
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditStateModal(st);
                        }}
                        className="px-2.5 py-1.5 hover:bg-slate-100 text-slate-600 hover:text-primary rounded-lg text-xs font-semibold flex items-center space-x-1"
                        title="Edit State & Image"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openAddDistrictModal(st._id);
                        }}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center space-x-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add District</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteState(st._id, st.name);
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete State"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="p-1 text-slate-400">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Districts Expandable Grid */}
                  {isExpanded && (
                    <div className="p-5 border-t border-surface-border bg-slate-50/50">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                        Registered Districts & Production Areas
                      </h4>
                      {districtCount === 0 ? (
                        <p className="text-xs text-slate-400">No districts added yet for {st.name}.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                          {st.districts.map((d: any) => (
                            <div
                              key={d._id || d.name}
                              className="bg-white p-3.5 rounded-xl border border-surface-border shadow-sm flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center space-x-3 mb-2">
                                  {d.image ? (
                                    <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0 border border-surface-border shadow-sm">
                                      <img src={d.image} alt={d.name} className="w-full h-full object-cover" />
                                    </div>
                                  ) : (
                                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-surface-border flex items-center justify-center text-slate-400 flex-shrink-0">
                                      <ImageIcon className="w-4 h-4" />
                                    </div>
                                  )}

                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-xs text-text-primary truncate">{d.name}</span>
                                      <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium ml-1">
                                        {d.areas?.length || 0} Areas
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {d.areas && d.areas.length > 0 && (
                                  <div className="mt-2 text-[11px] text-slate-500 space-y-0.5 pl-1">
                                    {d.areas.map((a: any, idx: number) => (
                                      <p key={idx} className="truncate">
                                        • {a.name} {a.pincode ? `(${a.pincode})` : ''}
                                      </p>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-end space-x-1 pt-2 mt-2 border-t border-surface-border">
                                <button
                                  onClick={() => openEditDistrictModal(st._id, d)}
                                  className="p-1 text-slate-400 hover:text-primary hover:bg-slate-50 rounded"
                                  title="Edit District Image"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteDistrict(st._id, d._id, d.name)}
                                  className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                                  title="Delete District"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
        )}
      </div>

      {filteredLocations.length > 0 && (
        <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-sm">
          <Pagination
            currentPage={currentPage}
            totalItems={filteredLocations.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[5, 10, 20]}
            itemLabel="states"
          />
        </div>
      )}

      {/* Add / Edit State Modal with Image Upload */}
      {showStateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl p-6 shadow-xl border border-surface-border">
            <h3 className="text-base font-bold text-text-primary mb-1">
              {editingStateId ? 'Edit State Location' : 'Add State Territory'}
            </h3>
            <p className="text-xs text-text-secondary mb-4">
              Upload local territory image and save state details to MongoDB
            </p>

            <form onSubmit={handleSaveState} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1">
                  State Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g. Rajasthan"
                  className="w-full text-xs bg-slate-50 border border-surface-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white"
                />
              </div>

              {/* State Cover Image Upload */}
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1">
                  State Cover Image (Local Upload)
                </label>
                <input
                  type="file"
                  ref={stateFileInputRef}
                  onChange={handleStateImageChange}
                  accept="image/*"
                  className="hidden"
                />

                <div className="flex items-center space-x-3">
                  <div
                    onClick={() => stateFileInputRef.current?.click()}
                    className="flex-1 border-2 border-dashed border-slate-300 hover:border-primary rounded-xl p-3.5 text-center cursor-pointer transition-colors bg-slate-50 hover:bg-primary/5 flex flex-col items-center justify-center space-y-1"
                  >
                    <Upload className="w-4 h-4 text-primary" />
                    <span className="text-xs font-medium text-text-primary">Select local image</span>
                    <span className="text-[10px] text-slate-400">PNG, JPG, WEBP</span>
                  </div>

                  {statePreviewImage && (
                    <div className="w-16 h-16 rounded-xl border border-surface-border overflow-hidden bg-slate-100 flex-shrink-0 relative">
                      <img src={statePreviewImage} alt="State preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setShowStateModal(false)}
                  className="px-4 py-2 border border-surface-border rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors"
                >
                  {isSubmitting ? 'Saving...' : editingStateId ? 'Update State' : 'Save State'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit District Modal with Image Upload */}
      {showDistrictModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl p-6 shadow-xl border border-surface-border">
            <h3 className="text-base font-bold text-text-primary mb-1">
              {editingDistrictId ? 'Edit District' : 'Add District / Mining Hub'}
            </h3>
            <p className="text-xs text-text-secondary mb-4">
              Attach district name, cluster area, pincode, and district image
            </p>

            <form onSubmit={handleSaveDistrict} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1">
                  District Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  placeholder="e.g. Kishangarh"
                  className="w-full text-xs bg-slate-50 border border-surface-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white"
                />
              </div>

              {!editingDistrictId && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1">Primary Area / Cluster</label>
                    <input
                      type="text"
                      value={districtAreaName}
                      onChange={(e) => setDistrictAreaName(e.target.value)}
                      placeholder="e.g. Marble Mandi"
                      className="w-full text-xs bg-slate-50 border border-surface-border rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1">Pincode</label>
                    <input
                      type="text"
                      value={districtPincode}
                      onChange={(e) => setDistrictPincode(e.target.value)}
                      placeholder="e.g. 305801"
                      className="w-full text-xs bg-slate-50 border border-surface-border rounded-xl px-3 py-2 font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </>
              )}

              {/* District Image Upload */}
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1">
                  District Image (Local Upload)
                </label>
                <input
                  type="file"
                  ref={districtFileInputRef}
                  onChange={handleDistrictImageChange}
                  accept="image/*"
                  className="hidden"
                />

                <div className="flex items-center space-x-3">
                  <div
                    onClick={() => districtFileInputRef.current?.click()}
                    className="flex-1 border-2 border-dashed border-slate-300 hover:border-primary rounded-xl p-3.5 text-center cursor-pointer transition-colors bg-slate-50 hover:bg-primary/5 flex flex-col items-center justify-center space-y-1"
                  >
                    <Upload className="w-4 h-4 text-primary" />
                    <span className="text-xs font-medium text-text-primary">Select local image</span>
                    <span className="text-[10px] text-slate-400">PNG, JPG, WEBP</span>
                  </div>

                  {districtPreviewImage && (
                    <div className="w-16 h-16 rounded-xl border border-surface-border overflow-hidden bg-slate-100 flex-shrink-0 relative">
                      <img src={districtPreviewImage} alt="District preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setShowDistrictModal(false)}
                  className="px-4 py-2 border border-surface-border rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-primary hover:bg-primary-hover disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors"
                >
                  {isSubmitting ? 'Saving...' : editingDistrictId ? 'Update District' : 'Add District'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
