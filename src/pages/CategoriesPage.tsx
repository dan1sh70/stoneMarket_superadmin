import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Tag,
  Plus,
  Trash2,
  Edit2,
  RefreshCw,
  Search,
  Pickaxe,
  Factory,
  Store,
  Briefcase,
  Layers
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { Pagination } from '../components/Pagination';
import { useToast } from '../components/Toast';

type CategoryType = 'mining' | 'manufacturer' | 'showroom' | 'trader' | 'service' | 'main';

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  sort_order?: number;
  status?: string;
  createdAt?: string;
}

export const CategoriesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const tabParam = (searchParams.get('tab') as CategoryType) || 'mining';
  const [activeTab, setActiveTab] = useState<CategoryType>(tabParam);

  const [categoriesData, setCategoriesData] = useState<{
    miningCategories: CategoryItem[];
    manufacturerCategories: CategoryItem[];
    showroomCategories: CategoryItem[];
    traderCategories: CategoryItem[];
    serviceCategories: CategoryItem[];
    mainCategories: CategoryItem[];
  }>({
    miningCategories: [],
    manufacturerCategories: [],
    showroomCategories: [],
    traderCategories: [],
    serviceCategories: [],
    mainCategories: []
  });

  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const res = await superAdminService.getCategories();
      setCategoriesData({
        miningCategories: res.miningCategories || [],
        manufacturerCategories: res.manufacturerCategories || [],
        showroomCategories: res.showroomCategories || [],
        traderCategories: res.traderCategories || [],
        serviceCategories: res.serviceCategories || [],
        mainCategories: res.mainCategories || []
      });
    } catch (err: any) {
      toast.error('Failed to load categories from database.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleTabChange = (tab: CategoryType) => {
    setActiveTab(tab);
    setSearchParams({ tab });
    setCurrentPage(1);
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}" from ${activeTab}?`)) {
      return;
    }

    try {
      await superAdminService.deleteCategory(id, { type: activeTab });
      toast.success(`Category "${name}" deleted successfully.`);
      loadCategories();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete category.');
    }
  };

  const getListForActiveTab = (): CategoryItem[] => {
    switch (activeTab) {
      case 'mining':
        return categoriesData.miningCategories;
      case 'manufacturer':
        return categoriesData.manufacturerCategories;
      case 'showroom':
        return categoriesData.showroomCategories;
      case 'trader':
        return categoriesData.traderCategories;
      case 'service':
        return categoriesData.serviceCategories;
      case 'main':
        return categoriesData.mainCategories;
      default:
        return [];
    }
  };

  const currentList = getListForActiveTab();
  const filteredList = currentList.filter((cat) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      cat.name?.toLowerCase().includes(term) ||
      cat.slug?.toLowerCase().includes(term) ||
      cat.description?.toLowerCase().includes(term)
    );
  });

  const tabConfigs: { id: CategoryType; label: string; icon: any; count: number; badgeColor: string; description: string }[] = [
    {
      id: 'mining',
      label: 'Mining Categories',
      icon: Pickaxe,
      count: categoriesData.miningCategories.length,
      badgeColor: 'bg-amber-100 text-amber-800',
      description: 'Categories for quarry owners and rough block extractors'
    },
    {
      id: 'manufacturer',
      label: 'Manufacturer Categories',
      icon: Factory,
      count: categoriesData.manufacturerCategories.length,
      badgeColor: 'bg-blue-100 text-blue-800',
      description: 'Categories for processing factories, cutters, and calibrated tile units'
    },
    {
      id: 'showroom',
      label: 'Showroom Product Types',
      icon: Store,
      count: categoriesData.showroomCategories.length,
      badgeColor: 'bg-emerald-100 text-emerald-800',
      description: 'Categories for luxury galleries, retail outlets, and finished stone studios'
    },
    {
      id: 'trader',
      label: 'Trader Categories',
      icon: Briefcase,
      count: categoriesData.traderCategories.length,
      badgeColor: 'bg-purple-100 text-purple-800',
      description: 'Categories for commercial intermediaries, bulk stockists, and exporters'
    },
    {
      id: 'service',
      label: 'Service Categories',
      icon: Layers,
      count: categoriesData.serviceCategories.length,
      badgeColor: 'bg-slate-100 text-slate-800',
      description: 'Categories for industrial service contractors and machinery repair'
    }
  ];

  const activeTabConfig = tabConfigs.find((t) => t.id === activeTab) || tabConfigs[0];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-text-primary tracking-tight">Business & Product Categories</h1>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {currentList.length} Total in DB
            </span>
          </div>
          <p className="text-xs text-text-secondary mt-0.5">
            Admin pre-defined categories attached to products uploaded by Mining, Manufacturers, Showrooms, and Traders.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to={`/categories/new?type=${activeTab}`}
            className="px-3.5 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add {activeTabConfig.label.replace(' Categories', '').replace(' Product Types', '')}</span>
          </Link>

          <button
            onClick={loadCategories}
            className="p-2 border border-surface-border bg-white rounded-xl text-slate-600 hover:text-primary transition-all shadow-sm"
            title="Refresh from MongoDB"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Segment Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {tabConfigs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`p-3 rounded-2xl border text-left transition-all relative ${
                isActive
                  ? 'border-primary bg-primary/5 text-primary shadow-sm ring-1 ring-primary'
                  : 'bg-white border-surface-border hover:bg-slate-50 text-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${tab.badgeColor}`}>
                  {tab.count}
                </span>
              </div>
              <p className="text-xs font-bold truncate">{tab.label}</p>
              <p className="text-[10px] text-text-secondary mt-0.5 line-clamp-1">{tab.description}</p>
            </button>
          );
        })}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-text-secondary">
          Showing categories for <span className="font-bold text-text-primary capitalize">{activeTab}</span>. Vendors select these when uploading products.
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={`Search ${activeTab} categories...`}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-surface-border rounded-xl focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white"
          />
        </div>
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {isLoading ? (
          <div className="col-span-full py-16 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading {activeTab} categories from MongoDB...
          </div>
        ) : filteredList.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-400 text-xs bg-white rounded-2xl border border-surface-border">
            <Tag className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-text-primary text-sm">No {activeTab} categories found</p>
            <p className="text-slate-400 text-xs mt-1">Click "Add Category" above to create one.</p>
          </div>
        ) : (
          filteredList
            .slice((currentPage - 1) * pageSize, currentPage * pageSize)
            .map((cat) => (
              <div
                key={cat._id || cat.slug}
                className="bg-white rounded-2xl border border-surface-border shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow group"
              >
                {/* Category Thumbnail if present */}
                {cat.image ? (
                  <div className="h-32 w-full bg-slate-100 relative overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 right-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        cat.status === 'inactive' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {cat.status || 'Active'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="h-20 w-full bg-slate-50 flex items-center justify-between p-4 border-b border-surface-border">
                    <div className="p-2 bg-blue-50 text-primary rounded-xl">
                      <Tag className="w-4 h-4" />
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      cat.status === 'inactive' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {cat.status || 'Active'}
                    </span>
                  </div>
                )}

                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <h3 className="text-xs font-bold text-text-primary line-clamp-1">{cat.name}</h3>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{cat.slug}</p>
                    {cat.description && (
                      <p className="text-[11px] text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-surface-border mt-3">
                    <span className="text-[10px] text-slate-400">Order: {cat.sort_order ?? 0}</span>
                    <div className="flex items-center space-x-1">
                      <Link
                        to={`/categories/${cat._id}/edit?type=${activeTab}`}
                        className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-primary rounded-lg transition-colors"
                        title="Edit Category"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleDeleteCategory(cat._id, cat.name)}
                        className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
        )}
      </div>

      {/* Pagination */}
      {filteredList.length > 0 && (
        <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-sm">
          <Pagination
            currentPage={currentPage}
            totalItems={filteredList.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[8, 12, 24, 48]}
            itemLabel="categories"
          />
        </div>
      )}
    </div>
  );
};
