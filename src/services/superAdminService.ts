import apiClient from './apiClient';

export const superAdminService = {
  // 1. Authentication
  login: async (credentials: { mobile?: string; email?: string; password: string }) => {
    const res = await apiClient.post('/v1/auth/login', credentials);
    return res.data;
  },

  getCurrentUser: async () => {
    const res = await apiClient.get('/v1/auth/me');
    return res.data;
  },

  logout: async () => {
    try {
      await apiClient.post('/customer/logout');
    } catch (e) {
      // ignore network errors
    }
    localStorage.removeItem('superadmin_token');
    localStorage.removeItem('superadmin_user');
  },

  // 2. Dashboard KPIs & Live Analytics
  getDashboardAnalytics: async () => {
    const res = await apiClient.get('/admin/super/dashboard-stats');
    return res.data?.data || res.data;
  },

  // 3. User Management
  getUsers: async (params?: { role?: string; status?: string; page?: number; limit?: number; search?: string }) => {
    const res = await apiClient.get('/v1/admin/users', { params }).catch(async () => {
      return await apiClient.get('/admin/users', { params });
    });
    return res.data;
  },

  updateUserStatus: async (userId: string, status: string) => {
    const res = await apiClient.put(`/v1/admin/users/${userId}/status`, { status }).catch(async () => {
      return await apiClient.put(`/admin/users/${userId}/status`, { status });
    });
    return res.data;
  },

  // 4. Business Management & Verifications
  getBusinesses: async (params?: { business_type?: string; is_verified?: boolean; status?: string; search?: string; page?: number; limit?: number }) => {
    const res = await apiClient.get('/admin/super/businesses', { params });
    return res.data?.data || res.data;
  },

  verifyBusiness: async (businessId: string, payload: { is_verified?: boolean; verification_status?: string; gstVerified?: boolean; documentsVerified?: boolean }) => {
    const res = await apiClient.put(`/admin/super/businesses/${businessId}/verify`, payload);
    return res.data?.data || res.data;
  },

  updateBusinessStatus: async (businessId: string, status: string) => {
    const res = await apiClient.put(`/admin/super/businesses/${businessId}/verify`, { status });
    return res.data?.data || res.data;
  },

  // 5. Catalogue & Listing Management
  getListings: async (params?: { status?: string; category?: string; search?: string; page?: number; limit?: number }) => {
    const res = await apiClient.get('/v1/admin/listings', { params })
      .catch(() => apiClient.get('/admin/listings', { params }))
      .catch(() => apiClient.get('/catalogue', { params }));
    return res.data;
  },

  getListingById: async (listingId: string) => {
    const res = await apiClient.get(`/v1/admin/listings/${listingId}`)
      .catch(() => apiClient.get(`/admin/listings/${listingId}`))
      .catch(() => apiClient.get(`/catalogue/${listingId}`));
    return res.data?.data || res.data;
  },

  deleteListing: async (listingId: string) => {
    const res = await apiClient.delete(`/v1/admin/listings/${listingId}`)
      .catch(() => apiClient.delete(`/admin/listings/${listingId}`));
    return res.data;
  },

  updateListingStatus: async (listingId: string, status: string) => {
    const res = await apiClient.patch(`/catalogue/${listingId}/status`, { status });
    return res.data;
  },

  // 6. Inquiries Oversight
  getInquiries: async (params?: { page?: number; limit?: number; status?: string }) => {
    const res = await apiClient.get('/inquiries/admin/all', { params });
    return res.data;
  },

  // 7. Leads Management
  getLeads: async (params?: { status?: string; priority?: string; page?: number; limit?: number }) => {
    const res = await apiClient.get('/admin/super/leads', { params });
    return res.data?.data || res.data;
  },

  updateLeadStatus: async (leadId: string, status: string) => {
    const res = await apiClient.patch(`/admin/super/leads/${leadId}/status`, { status });
    return res.data;
  },

  // 8. Reports & Complaints / Support Tickets
  getReports: async (params?: { status?: string; category?: string }) => {
    const res = await apiClient.get('/admin/super/reports', { params });
    return res.data?.data || res.data;
  },

  updateReportStatus: async (reportId: string, status: string) => {
    const res = await apiClient.patch(`/admin/super/reports/${reportId}/status`, { status });
    return res.data;
  },

  // 9. Advertisements
  getAds: async () => {
    const res = await apiClient.get('/v1/ads').catch(() => apiClient.get('/ads'));
    return res.data;
  },

  createAd: async (payload: any) => {
    const res = await apiClient.post('/v1/ads', payload).catch(() => apiClient.post('/ads', payload));
    return res.data;
  },

  // 10. Categories Management (CRUD with DB fallback & auto-seed)
  getCategories: async (params?: { type?: string }) => {
    const res = await apiClient.get('/admin/super/categories', { params });
    return res.data?.data || res.data;
  },

  getCategoryById: async (id: string, params?: { type?: string }) => {
    const res = await apiClient.get(`/admin/super/categories/${id}`, { params });
    return res.data?.data || res.data;
  },

  createCategory: async (payload: { name: string; slug?: string; description?: string; type?: string; image?: string; sort_order?: number; status?: string }) => {
    const res = await apiClient.post('/admin/super/categories', payload);
    return res.data?.data || res.data;
  },

  updateCategory: async (id: string, payload: any) => {
    const res = await apiClient.put(`/admin/super/categories/${id}`, payload);
    return res.data?.data || res.data;
  },

  deleteCategory: async (id: string, params?: { type?: string }) => {
    const res = await apiClient.delete(`/admin/super/categories/${id}`, { params });
    return res.data?.data || res.data;
  },

  // 11. Locations Management (CRUD with DB hierarchy & auto-seed)
  getLocations: async () => {
    const res = await apiClient.get('/admin/super/locations');
    return res.data?.data || res.data;
  },

  createState: async (payload: { name: string; image?: string }) => {
    const res = await apiClient.post('/admin/super/locations', payload);
    return res.data?.data || res.data;
  },

  updateState: async (stateId: string, payload: { name?: string; image?: string }) => {
    const res = await apiClient.put(`/admin/super/locations/${stateId}`, payload);
    return res.data?.data || res.data;
  },

  addDistrictToState: async (stateId: string, payload: { districtName: string; areaName?: string; pincode?: string; image?: string }) => {
    const res = await apiClient.post(`/admin/super/locations/${stateId}/districts`, payload);
    return res.data?.data || res.data;
  },

  updateDistrict: async (stateId: string, districtId: string, payload: { districtName?: string; image?: string }) => {
    const res = await apiClient.put(`/admin/super/locations/${stateId}/districts/${districtId}`, payload);
    return res.data?.data || res.data;
  },

  deleteDistrict: async (stateId: string, districtId: string) => {
    const res = await apiClient.delete(`/admin/super/locations/${stateId}/districts/${districtId}`);
    return res.data?.data || res.data;
  },

  deleteState: async (stateId: string) => {
    const res = await apiClient.delete(`/admin/super/locations/${stateId}`);
    return res.data?.data || res.data;
  },

  // 12. Audit Logs
  getAuditLogs: async () => {
    const res = await apiClient.get('/v1/admin/logs').catch(() => apiClient.get('/admin/logs'));
    return res.data;
  },

  // 13. Notifications & Announcements
  getAnnouncements: async () => {
    const res = await apiClient.get('/admin/super/announcements');
    return res.data?.data || res.data;
  },

  publishAnnouncement: async (payload: { title: string; content: string; type?: string; targetAudience?: string }) => {
    const res = await apiClient.post('/admin/super/announcements', payload);
    return res.data;
  },

  deleteAnnouncement: async (id: string) => {
    const res = await apiClient.delete(`/admin/super/announcements/${id}`);
    return res.data;
  },

  // 14. Admin & Staff RBAC Management
  getStaff: async () => {
    const res = await apiClient.get('/admin/super/staff');
    return res.data?.data || res.data;
  },

  createStaff: async (payload: { name: string; mobile: string; email: string; password?: string }) => {
    const res = await apiClient.post('/admin/super/staff', payload);
    return res.data;
  },

  // 15. Platform Settings
  getPlatformSettings: async () => {
    const res = await apiClient.get('/admin/super/settings');
    return res.data?.data || res.data;
  },

  savePlatformSettings: async (settings: any) => {
    const res = await apiClient.put('/admin/super/settings', settings);
    return res.data;
  },

  getApiKeys: async () => {
    const res = await apiClient.get('/admin/super/settings/keys');
    return res.data?.data || res.data;
  },

  saveApiKeys: async (keys: any) => {
    const res = await apiClient.put('/admin/super/settings/keys', keys);
    return res.data?.data || res.data;
  },

  getGeneralPublicKeys: async () => {
    const res = await apiClient.get('/app/keys').catch(() => apiClient.get('/v1/app/keys'));
    return res.data?.data || res.data;
  },

  // 16. System Health Monitoring
  getSystemHealth: async () => {
    const res = await apiClient.get('/app/version').catch(() => ({ data: { version: '1.0.0', status: 'online' } }));
    return res.data;
  },

  // 17. Custom Pages Management (CMS, Policies, Terms, About, Legal)
  getCustomPages: async (params?: { search?: string; category?: string; status?: string }) => {
    const res = await apiClient.get('/admin/super/pages', { params });
    return res.data?.data || res.data;
  },

  getCustomPageByIdOrSlug: async (idOrSlug: string) => {
    const res = await apiClient.get(`/admin/super/pages/${idOrSlug}`);
    return res.data?.data || res.data;
  },

  createCustomPage: async (payload: {
    title: string;
    slug?: string;
    category: string;
    content: string;
    summary?: string;
    status: string;
    meta_title?: string;
    meta_description?: string;
  }) => {
    const res = await apiClient.post('/admin/super/pages', payload);
    return res.data?.data || res.data;
  },

  updateCustomPage: async (id: string, payload: {
    title?: string;
    slug?: string;
    category?: string;
    content?: string;
    summary?: string;
    status?: string;
    meta_title?: string;
    meta_description?: string;
  }) => {
    const res = await apiClient.put(`/admin/super/pages/${id}`, payload);
    return res.data?.data || res.data;
  },

  toggleCustomPageStatus: async (id: string, status: string) => {
    const res = await apiClient.patch(`/admin/super/pages/${id}/status`, { status });
    return res.data?.data || res.data;
  },

  deleteCustomPage: async (id: string) => {
    const res = await apiClient.delete(`/admin/super/pages/${id}`);
    return res.data?.data || res.data;
  },

  // 18. Vision OCR Hub (Stone Image Matching & Estimation Document OCR)
  matchStoneImage: async (formData: FormData) => {
    const res = await apiClient.post('/v1/ocr/stone-match', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).catch(() => apiClient.post('/ocr/stone-match', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }));
    return res.data?.data || res.data;
  },

  parseEstimateImage: async (formData: FormData) => {
    const res = await apiClient.post('/v1/ocr/estimate-parse', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).catch(() => apiClient.post('/ocr/estimate-parse', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }));
    return res.data?.data || res.data;
  },

  saveParsedEstimate: async (payload: any) => {
    const res = await apiClient.post('/v1/ocr/save-parsed-estimate', payload)
      .catch(() => apiClient.post('/ocr/save-parsed-estimate', payload));
    return res.data?.data || res.data;
  },

  // 19. Stone Market Activities & Blog CMS
  getActivities: async (params?: { search?: string; type?: string; status?: string; page?: number; limit?: number }) => {
    const res = await apiClient.get('/admin/super/activities', { params })
      .catch(() => apiClient.get('/app/activities', { params }))
      .catch(() => apiClient.get('/v1/app/activities', { params }));
    return res.data?.data || res.data;
  },

  getActivityByIdOrSlug: async (idOrSlug: string) => {
    const res = await apiClient.get(`/admin/super/activities/${idOrSlug}`)
      .catch(() => apiClient.get(`/app/activities/${idOrSlug}`))
      .catch(() => apiClient.get(`/v1/app/activities/${idOrSlug}`));
    return res.data?.data || res.data;
  },

  createActivity: async (payload: {
    title: string;
    slug?: string;
    description?: string;
    content?: string;
    image?: string;
    gallery_images?: string[];
    type: string;
    category?: string;
    tags?: string[] | string;
    url?: string;
    author_name?: string;
    status: string;
    is_featured?: boolean;
    published_at?: string;
  }) => {
    const res = await apiClient.post('/admin/super/activities', payload);
    return res.data?.data || res.data;
  },

  updateActivity: async (id: string, payload: {
    title?: string;
    slug?: string;
    description?: string;
    content?: string;
    image?: string;
    gallery_images?: string[];
    type?: string;
    category?: string;
    tags?: string[] | string;
    url?: string;
    author_name?: string;
    status?: string;
    is_featured?: boolean;
    published_at?: string;
  }) => {
    const res = await apiClient.put(`/admin/super/activities/${id}`, payload);
    return res.data?.data || res.data;
  },

  toggleActivityStatus: async (id: string, status: string) => {
    const res = await apiClient.patch(`/admin/super/activities/${id}/status`, { status });
    return res.data?.data || res.data;
  },

  deleteActivity: async (id: string) => {
    const res = await apiClient.delete(`/admin/super/activities/${id}`);
    return res.data?.data || res.data;
  },

  // 20. Stone Gallery Colors Management
  getGalleryColors: async (params?: { search?: string; status?: string }) => {
    const res = await apiClient.get('/admin/super/gallery-colors', { params })
      .catch(() => apiClient.get('/granite-colors', { params }))
      .catch(() => apiClient.get('/v1/granite-colors', { params }));
    return res.data?.data || res.data;
  },

  getGalleryVendorCandidates: async () => {
    const res = await apiClient.get('/admin/super/gallery-colors/vendor-candidates');
    return res.data?.data || res.data;
  },

  createGalleryColor: async (payload: {
    name: string;
    image: string;
    color_group?: string;
    origin?: string;
    description?: string;
    status?: string;
    sort_order?: number;
    assigned_vendors?: any[];
  }) => {
    const res = await apiClient.post('/admin/super/gallery-colors', payload);
    return res.data?.data || res.data;
  },

  updateGalleryColor: async (id: string, payload: {
    name?: string;
    image?: string;
    color_group?: string;
    origin?: string;
    description?: string;
    status?: string;
    sort_order?: number;
    assigned_vendors?: any[];
  }) => {
    const res = await apiClient.put(`/admin/super/gallery-colors/${id}`, payload);
    return res.data?.data || res.data;
  },

  toggleGalleryColorStatus: async (id: string, status: string) => {
    const res = await apiClient.patch(`/admin/super/gallery-colors/${id}/status`, { status });
    return res.data?.data || res.data;
  },

  deleteGalleryColor: async (id: string) => {
    const res = await apiClient.delete(`/admin/super/gallery-colors/${id}`);
    return res.data?.data || res.data;
  },

  // 21. Home Page Ads & Promotional Banners Management
  getHomeBanners: async (params?: { status?: string; search?: string }) => {
    const res = await apiClient.get('/admin/super/home-banners', { params })
      .catch(() => apiClient.get('/home/banners', { params }))
      .catch(() => apiClient.get('/v1/home/banners', { params }));
    return res.data?.data || res.data;
  },

  createHomeBanner: async (payload: {
    title: string;
    subtitle?: string;
    description?: string;
    image: string;
    mobile_image?: string;
    button_text?: string;
    button_url?: string;
    target_type?: string;
    target_id?: string;
    sort_order?: number;
    status?: string;
    start_date?: string;
    end_date?: string;
    priority?: number;
  }) => {
    const res = await apiClient.post('/admin/super/home-banners', payload);
    return res.data?.data || res.data;
  },

  updateHomeBanner: async (id: string, payload: {
    title?: string;
    subtitle?: string;
    description?: string;
    image?: string;
    mobile_image?: string;
    button_text?: string;
    button_url?: string;
    target_type?: string;
    target_id?: string;
    sort_order?: number;
    status?: string;
    start_date?: string;
    end_date?: string;
    priority?: number;
  }) => {
    const res = await apiClient.put(`/admin/super/home-banners/${id}`, payload);
    return res.data?.data || res.data;
  },

  toggleHomeBannerStatus: async (id: string, status: string) => {
    const res = await apiClient.patch(`/admin/super/home-banners/${id}/status`, { status });
    return res.data?.data || res.data;
  },

  deleteHomeBanner: async (id: string) => {
    const res = await apiClient.delete(`/admin/super/home-banners/${id}`);
    return res.data?.data || res.data;
  },

  // 22. Feed Ads & Promotional Campaigns Oversight & Analytics
  getPromotionStatistics: async () => {
    const res = await apiClient.get('/admin/promotions/statistics')
      .catch(() => apiClient.get('/v1/admin/promotions/statistics'));
    return res.data?.data || res.data;
  },

  getVendorCampaigns: async (params?: {
    type?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const res = await apiClient.get('/admin/promotions/campaigns', { params })
      .catch(() => apiClient.get('/v1/admin/promotions/campaigns', { params }));
    return res.data?.data || res.data;
  },

  pauseVendorCampaign: async (id: string, reason?: string) => {
    const res = await apiClient.post(`/admin/promotions/campaigns/${id}/pause`, { reason })
      .catch(() => apiClient.post(`/v1/admin/promotions/campaigns/${id}/pause`, { reason }));
    return res.data?.data || res.data;
  },

  resumeVendorCampaign: async (id: string, reason?: string) => {
    const res = await apiClient.post(`/admin/promotions/campaigns/${id}/resume`, { reason })
      .catch(() => apiClient.post(`/v1/admin/promotions/campaigns/${id}/resume`, { reason }));
    return res.data?.data || res.data;
  },

  endVendorCampaign: async (id: string, reason?: string) => {
    const res = await apiClient.post(`/admin/promotions/campaigns/${id}/end`, { reason })
      .catch(() => apiClient.post(`/v1/admin/promotions/campaigns/${id}/end`, { reason }));
    return res.data?.data || res.data;
  },

  getPromotionPackages: async (params?: { type?: string; status?: string }) => {
    const res = await apiClient.get('/admin/promotions/packages', { params })
      .catch(() => apiClient.get('/v1/admin/promotions/packages', { params }));
    return res.data?.data || res.data;
  },

  getPromotionOrders: async (params?: { status?: string; page?: number; limit?: number }) => {
    const res = await apiClient.get('/admin/promotions/orders', { params })
      .catch(() => apiClient.get('/v1/admin/promotions/orders', { params }));
    return res.data?.data || res.data;
  },

  // 25. Dedicated Targeted Inquiry Routing & Vendor Allocation Hub
  getInquiryRoutingRules: async (params?: { rule_type?: string; status?: string; search?: string }) => {
    const res = await apiClient.get('/admin/super/inquiry-routing-rules', { params });
    return res.data?.data || res.data;
  },

  getInquiryRoutingCandidates: async () => {
    const res = await apiClient.get('/admin/super/inquiry-routing-rules/candidates');
    return res.data?.data || res.data;
  },

  createInquiryRoutingRule: async (payload: any) => {
    const res = await apiClient.post('/admin/super/inquiry-routing-rules', payload);
    return res.data?.data || res.data;
  },

  updateInquiryRoutingRule: async (id: string, payload: any) => {
    const res = await apiClient.put(`/admin/super/inquiry-routing-rules/${id}`, payload);
    return res.data?.data || res.data;
  },

  deleteInquiryRoutingRule: async (id: string) => {
    const res = await apiClient.delete(`/admin/super/inquiry-routing-rules/${id}`);
    return res.data?.data || res.data;
  },

  // --- FULL BUSINESS DETAIL & PRODUCT EDIT ---
  getBusinessFullDetail: async (id: string) => {
    const res = await apiClient.get(`/admin/super/businesses/${id}`);
    return res.data.data;
  },

  updateBusinessFullDetail: async (id: string, payload: any) => {
    const res = await apiClient.put(`/admin/super/businesses/${id}`, payload);
    return res.data.data;
  },

  updateAdminProduct: async (id: string, payload: any) => {
    const res = await apiClient.put(`/admin/super/products/${id}`, payload);
    return res.data.data;
  },

  deleteBusiness: async (id: string) => {
    const res = await apiClient.delete(`/admin/super/businesses/${id}`);
    return res.data;
  }
};
