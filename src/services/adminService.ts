import api from '@/lib/api';

// ===== Franchise Request Types =====

export interface FranchiseRequestProduct {
  _id: string;
  productName: string;
  productDP: number;
  mrp: number;
  cgst: number;
  sgst: number;
}

export interface FranchiseRequestItem {
  product: FranchiseRequestProduct;
  requestedQuantity: number;
  _id: string;
}

export interface FranchiseInfo {
  _id: string;
  name: string;
  shopName: string;
  vendorId: string;
  city: string;
}

export interface FranchiseRequest {
  _id: string;
  requestNo: string;
  franchise: FranchiseInfo;
  items: FranchiseRequestItem[];
  status: 'pending' | 'approved' | 'rejected';
  estimatedTotal: number;
  grandTotal?: number;
  totalTaxableValue?: number;
  totalCGST?: number;
  totalSGST?: number;
  requestDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface FranchiseRequestsResponse {
  requests: FranchiseRequest[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRequests: number;
    limit: number;
  };
}

// ===== API Functions =====

/**
 * Fetch all franchise product requests
 * API: GET /api/v1/admin/requests/list
 */
export const getFranchiseRequests = async (page = 1, limit = 10): Promise<FranchiseRequestsResponse> => {
  const response = await api.get('/api/v1/admin/requests/list', {
    params: { page, limit },
  });
  // Handle nested response: response.data may contain { success, data: { requests, pagination } }
  const body = response.data;
  if (body?.data?.requests) {
    return body.data;
  }
  if (body?.requests) {
    return body;
  }
  return { requests: [], pagination: { currentPage: 1, totalPages: 1, totalRequests: 0, limit } };
};

/**
 * Approve a franchise product request
 * API: PATCH /api/v1/admin/requests/{requestId}/approve
 */
export const approveFranchiseRequest = async (requestId: string) => {
  const response = await api.patch(`/api/v1/admin/requests/${requestId}/approve`);
  return response.data;
};

// ===== Product Management =====

/**
 * Update a product
 * API: PUT /api/v1/admin/product/update/{productId}
 */
export const updateProduct = async (productId: string, formData: FormData) => {
  const response = await api.put(`/api/v1/admin/product/update/${productId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

/**
 * Delete a product
 * API: DELETE /api/v1/admin/product/{productId}
 */
export const deleteProduct = async (productId: string) => {
  const response = await api.delete(`/api/v1/admin/product/${productId}`);
  return response.data;
};

// ===== Franchise Management =====

/**
 * Update a franchise
 * API: PUT /api/v1/admin/franchise/{franchiseId}
 */
export const updateFranchise = async (franchiseId: string, data: { name?: string; shopName?: string; phone?: string; city?: string; password?: string }) => {
  const response = await api.put(`/api/v1/admin/franchise/${franchiseId}`, data);
  return response.data;
};

/**
 * Delete (soft delete) a franchise
 * API: DELETE /api/v1/admin/franchise/{franchiseId}
 */
export const deleteFranchise = async (franchiseId: string) => {
  const response = await api.delete(`/api/v1/admin/franchise/${franchiseId}`);
  return response.data;
};

// ===== Bonus Management =====

export const getSelfRepurchaseCompanyBv = async (month?: string) => {
  const params: Record<string, unknown> = {};
  if (month) params.month = month;
  const response = await api.get('/api/v1/admin/self-repurchase-bonus/company-bv', { params });
  return response.data;
};

export const getSelfRepurchaseDistribution = async (month?: string) => {
  const params: Record<string, unknown> = {};
  if (month) params.month = month;
  const response = await api.get('/api/v1/admin/self-repurchase-bonus/distribution', { params });
  return response.data;
};

export const triggerSelfRepurchaseDistribution = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/self-repurchase-bonus/trigger-distribution', { year, month });
  return response.data;
};

export const getSelfRepurchaseLivePool = async () => {
  const response = await api.get('/api/v1/admin/self-repurchase-bonus/live-pool');
  return response.data;
};

export const getSelfRepurchaseEligibleUsers = async (month?: string) => {
  const params: Record<string, unknown> = {};
  if (month) params.month = month;
  const response = await api.get('/api/v1/admin/self-repurchase-bonus/eligible-users', { params });
  return response.data;
};

export const getSelfRepurchaseBvHistory = async () => {
  const response = await api.get('/api/v1/admin/self-repurchase-bonus/bv-history');
  return response.data;
};

export const getGlobalRepurchaseHistory = async (page = 1, limit = 20, memberId?: string) => {
  const params: Record<string, unknown> = { page, limit };
  if (memberId) params.memberId = memberId;
  const response = await api.get('/api/v1/admin/bonus/repurchase-history', { params });
  return response.data;
};

export const getLiveQualifiers = async (page = 1, limit = 20) => {
  const response = await api.get('/api/v1/admin/bonus/live-qualifiers', {
    params: { page, limit }
  });
  return response.data;
};

export const triggerRepurchaseDistribution = async () => {
  const response = await api.post('/api/v1/admin/bonus/trigger-repurchase-distribution');
  return response.data;
};

// ===== Beginner Matching Bonus Management =====

export const getBeginnerBonusPools = async (page = 1, limit = 12) => {
  const response = await api.get('/api/v1/admin/beginner-bonus/pools', {
    params: { page, limit }
  });
  return response.data;
};

export const getBeginnerBonusPoolDetail = async (year: number, month: number) => {
  const response = await api.get(`/api/v1/admin/beginner-bonus/pools/${year}/${month}`);
  return response.data;
};

export const getActiveBeginnerBonusUsers = async () => {
  const response = await api.get('/api/v1/admin/beginner-bonus/users');
  return response.data;
};

export const getBeginnerBonusLivePool = async () => {
  const response = await api.get('/api/v1/admin/beginner-bonus/live-pool');
  return response.data;
};

export const getBeginnerBonusUserDetail = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/beginner-bonus/users/${memberId}`);
  return response.data;
};

export const triggerBeginnerBonus = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/beginner-bonus/trigger', { year, month });
  return response.data;
};

export const applyBeginnerBonusCredits = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/beginner-bonus/apply-credits', { year, month });
  return response.data;
};

// ===== Startup Bonus Admin APIs =====

export const getStartupBonusLivePool = async () => {
  const response = await api.get('/api/v1/admin/startup-bonus/live-pool');
  return response.data;
};

export const getStartupBonusPools = async (page = 1, limit = 12) => {
  const response = await api.get('/api/v1/admin/startup-bonus/pools', {
    params: { page, limit }
  });
  return response.data;
};

export const getStartupBonusPoolDetail = async (year: number, month: number) => {
  const response = await api.get(`/api/v1/admin/startup-bonus/pools/${year}/${month}`);
  return response.data;
};

export const getActiveStartupBonusUsers = async () => {
  const response = await api.get('/api/v1/admin/startup-bonus/users');
  return response.data;
};

export const getStartupBonusUserDetail = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/startup-bonus/users/${memberId}`);
  return response.data;
};

export const triggerStartupBonus = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/startup-bonus/trigger', { year, month });
  return response.data;
};

export const applyStartupBonusCredits = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/startup-bonus/apply-credits', { year, month });
  return response.data;
};

// ===== Leadership Bonus Admin APIs =====

export const getLeadershipBonusLivePool = async () => {
  const response = await api.get('/api/v1/admin/leadership-bonus/live-pool');
  return response.data;
};

export const getLeadershipBonusPools = async (page = 1, limit = 12) => {
  const response = await api.get('/api/v1/admin/leadership-bonus/pools', {
    params: { page, limit }
  });
  return response.data;
};

export const getLeadershipBonusPoolDetail = async (year: number, month: number) => {
  const response = await api.get(`/api/v1/admin/leadership-bonus/pools/${year}/${month}`);
  return response.data;
};

export const getActiveLeadershipBonusUsers = async () => {
  const response = await api.get('/api/v1/admin/leadership-bonus/users');
  return response.data;
};

export const getLeadershipBonusUserDetail = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/leadership-bonus/users/${memberId}`);
  return response.data;
};

export const triggerLeadershipBonus = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/leadership-bonus/trigger', { year, month });
  return response.data;
};

export const applyLeadershipBonusCredits = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/leadership-bonus/apply-credits', { year, month });
  return response.data;
};

// ===== Tour Fund Admin APIs =====

export const getTourFundLivePool = async () => {
  const response = await api.get('/api/v1/admin/tour-fund/live-pool');
  return response.data;
};

export const getTourFundPools = async (page = 1, limit = 12) => {
  const response = await api.get('/api/v1/admin/tour-fund/pools', {
    params: { page, limit }
  });
  return response.data;
};

export const getTourFundPoolDetail = async (year: number, month: number) => {
  const response = await api.get(`/api/v1/admin/tour-fund/pools/${year}/${month}`);
  return response.data;
};

export const getActiveTourFundUsers = async () => {
  const response = await api.get('/api/v1/admin/tour-fund/users');
  return response.data;
};

export const getTourFundUserDetail = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/tour-fund/users/${memberId}`);
  return response.data;
};

export const triggerTourFund = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/tour-fund/trigger', { year, month });
  return response.data;
};

export const applyTourFundCredits = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/tour-fund/apply-credits', { year, month });
  return response.data;
};

// ===== Health & Education Bonus Admin APIs =====

export const getHealthEducationBonusLivePool = async () => {
  const response = await api.get('/api/v1/admin/health-education-bonus/live-pool');
  return response.data;
};

export const getHealthEducationBonusPools = async (page = 1, limit = 12) => {
  const response = await api.get('/api/v1/admin/health-education-bonus/pools', {
    params: { page, limit }
  });
  return response.data;
};

export const getHealthEducationBonusPoolDetail = async (year: number, month: number) => {
  const response = await api.get(`/api/v1/admin/health-education-bonus/pools/${year}/${month}`);
  return response.data;
};

export const getActiveHealthEducationBonusUsers = async () => {
  const response = await api.get('/api/v1/admin/health-education-bonus/users');
  return response.data;
};

export const getHealthEducationBonusUserDetail = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/health-education-bonus/users/${memberId}`);
  return response.data;
};

export const triggerHealthEducationBonus = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/health-education-bonus/trigger', { year, month });
  return response.data;
};

export const applyHealthEducationBonusCredits = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/health-education-bonus/apply-credits', { year, month });
  return response.data;
};

// ===== Bike & Car Fund Admin APIs =====

export const getBikeCarFundLivePool = async () => {
  const response = await api.get('/api/v1/admin/bike-car-fund/live-pool');
  return response.data;
};

export const getBikeCarFundPools = async (page = 1, limit = 12) => {
  const response = await api.get('/api/v1/admin/bike-car-fund/pools', {
    params: { page, limit }
  });
  return response.data;
};

export const getBikeCarFundPoolDetail = async (year: number, month: number) => {
  const response = await api.get(`/api/v1/admin/bike-car-fund/pools/${year}/${month}`);
  return response.data;
};

export const getActiveBikeCarFundUsers = async () => {
  const response = await api.get('/api/v1/admin/bike-car-fund/users');
  return response.data;
};

export const getBikeCarFundUserDetail = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/bike-car-fund/users/${memberId}`);
  return response.data;
};

export const triggerBikeCarFund = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/bike-car-fund/trigger', { year, month });
  return response.data;
};

export const applyBikeCarFundCredits = async (year: number, month: number) => {
  const response = await api.post('/api/v1/admin/bike-car-fund/apply-credits', { year, month });
  return response.data;
};

// ===== House Fund Admin APIs =====

export const getHouseFundLivePool = async () => {
  const response = await api.get('/api/v1/admin/house-fund/live-pool');
  return response.data;
};

export const getHouseFundPools = async (page = 1, limit = 12) => {
  const response = await api.get('/api/v1/admin/house-fund/pools', {
    params: { page, limit }
  });
  return response.data;
};

export const getHouseFundPoolDetail = async (cycleYear: number, cycleNumber: number) => {
  const response = await api.get(`/api/v1/admin/house-fund/pools/${cycleYear}/${cycleNumber}`);
  return response.data;
};

export const getActiveHouseFundUsers = async () => {
  const response = await api.get('/api/v1/admin/house-fund/users');
  return response.data;
};

export const getHouseFundUserDetail = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/house-fund/users/${memberId}`);
  return response.data;
};

export const triggerHouseFund = async (cycleYear: number, cycleNumber: number) => {
  const response = await api.post('/api/v1/admin/house-fund/trigger', { cycleYear, cycleNumber });
  return response.data;
};

export const applyHouseFundCredits = async (cycleYear: number, cycleNumber: number) => {
  const response = await api.post('/api/v1/admin/house-fund/apply-credits', { cycleYear, cycleNumber });
  return response.data;
};

// ===== Royalty Fund Admin APIs =====

export const getRoyaltyFundLivePool = async () => {
  const response = await api.get('/api/v1/admin/royalty-fund/live-pool');
  return response.data;
};

export const getRoyaltyFundPools = async (page = 1, limit = 12) => {
  const response = await api.get('/api/v1/admin/royalty-fund/pools', {
    params: { page, limit }
  });
  return response.data;
};

export const getRoyaltyFundPoolDetail = async (cycleYear: number) => {
  const response = await api.get(`/api/v1/admin/royalty-fund/pools/${cycleYear}`);
  return response.data;
};

export const getActiveRoyaltyFundUsers = async () => {
  const response = await api.get('/api/v1/admin/royalty-fund/users');
  return response.data;
};

export const getRoyaltyFundUserDetail = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/royalty-fund/users/${memberId}`);
  return response.data;
};

export const triggerRoyaltyFund = async (cycleYear: number) => {
  const response = await api.post('/api/v1/admin/royalty-fund/trigger', { cycleYear });
  return response.data;
};

export const applyRoyaltyFundCredits = async (cycleYear: number) => {
  const response = await api.post('/api/v1/admin/royalty-fund/apply-credits', { cycleYear });
  return response.data;
};

// ===== SSVPL Super Bonus Admin APIs =====

export const getSsvplSuperBonusLivePool = async () => {
  const response = await api.get('/api/v1/admin/ssvpl-super-bonus/live-pool');
  return response.data;
};

export const getSsvplSuperBonusPools = async (page = 1, limit = 12) => {
  const response = await api.get('/api/v1/admin/ssvpl-super-bonus/pools', {
    params: { page, limit }
  });
  return response.data;
};

export const getSsvplSuperBonusPoolDetail = async (cycleYear: number) => {
  const response = await api.get(`/api/v1/admin/ssvpl-super-bonus/pools/${cycleYear}`);
  return response.data;
};

export const getActiveSsvplSuperBonusUsers = async () => {
  const response = await api.get('/api/v1/admin/ssvpl-super-bonus/users');
  return response.data;
};

export const getSsvplSuperBonusUserDetail = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/ssvpl-super-bonus/users/${memberId}`);
  return response.data;
};

export const triggerSsvplSuperBonus = async (cycleYear: number) => {
  const response = await api.post('/api/v1/admin/ssvpl-super-bonus/trigger', { cycleYear });
  return response.data;
};

export const applySsvplSuperBonusCredits = async (cycleYear: number) => {
  const response = await api.post('/api/v1/admin/ssvpl-super-bonus/apply-credits', { cycleYear });
  return response.data;
};

// Fetch Tree BV Summary for a specific user (Admin)
export const getAdminTreeBVSummary = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/tree-bv-summary/${memberId}`);
  return response.data;
};

// Fetch Personal BV Summary for a specific user (Admin) — isolated feature
export const getAdminPersonalBVSummary = async (memberId: string) => {
  const response = await api.get(`/api/v1/admin/personal-bv-summary/${memberId}`);
  return response.data;
};

// ===== Admin Franchise Payout APIs =====

export const getAdminFranchisePayoutList = async (page = 1, limit = 10, status?: string) => {
  const params: Record<string, unknown> = { page, limit };
  if (status) params.status = status;
  const response = await api.get('/api/v1/admin/franchise-payout/list', { params });
  return response.data;
};

export const getAdminFranchiseLiveBV = async (hasBvOnly = true) => {
  const response = await api.get('/api/v1/admin/franchise-payout/live-bv', {
    params: { hasBvOnly }
  });
  return response.data;
};

export const markFranchisePayoutPaid = async (id: string, transactionRef: string) => {
  const response = await api.patch(`/api/v1/admin/franchise-payout/${id}/mark-paid`, { transactionRef });
  return response.data;
};


// ===== View as member (read-only impersonation) =====

export interface ImpersonationGrant {
  token: string;
  expiresAt: string;
  user: { memberId: string; fullName: string };
  admin: { memberId: string; fullName: string };
}

export const startImpersonation = async (memberId: string): Promise<ImpersonationGrant> => {
  const res = await api.post(`/api/v1/admin/users/${encodeURIComponent(memberId)}/impersonate`);
  return res.data.data;
};
