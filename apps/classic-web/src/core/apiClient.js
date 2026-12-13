let authToken = localStorage.getItem('dj_auth_token') || '';

export function getAuthToken() {
  return authToken;
}

export function setAuthToken(token) {
  authToken = token || '';
  if (authToken) localStorage.setItem('dj_auth_token', authToken);
  else localStorage.removeItem('dj_auth_token');
}

export async function apiRequest(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  const res = await fetch(path, {
    credentials: 'same-origin',
    ...options, headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const API = {
  health: () => apiRequest('/api/health'),
  bootstrap: () => apiRequest('/api/bootstrap'),
  demoSession: (userId) => apiRequest('/api/auth/demo-session', { method: 'POST', body: { userId } }),
  adminLogin: (passcode) => apiRequest('/api/auth/admin-login', { method: 'POST', body: { passcode } }),
  login: (payload) => apiRequest('/api/auth/login', { method: 'POST', body: payload }),
  requestOtp: (payload) => apiRequest('/api/auth/request-otp', { method: 'POST', body: payload }),
  verifyOtp: (payload) => apiRequest('/api/auth/verify-otp', { method: 'POST', body: payload }),
  logoutSession: () => apiRequest('/api/auth/logout', { method: 'POST', body: {} }),
  updateUser: (id, payload) => apiRequest(`/api/users/${id}`, { method: 'PATCH', body: payload }),
  topupWallet: (payload) => apiRequest('/api/wallet/topup', { method: 'POST', body: payload }),
  createPaymentIntent: (payload) => apiRequest('/api/payments/create-intent', { method: 'POST', body: payload }),
  estimate: (payload) => apiRequest('/api/estimate', { method: 'POST', body: payload }),
  createRide: (payload) => apiRequest('/api/rides', { method: 'POST', body: payload }),
  rideAction: (id, action, payload = {}) => apiRequest(`/api/rides/${id}/${action}`, { method: 'POST', body: payload }),
  updateDriver: (id, payload) => apiRequest(`/api/drivers/${id}`, { method: 'PATCH', body: payload }),
  registerDriver: (payload) => apiRequest('/api/drivers', { method: 'POST', body: payload }),
  driverPayout: (id, payload = {}) => apiRequest(`/api/drivers/${id}/payout`, { method: 'POST', body: payload }),
  submitDriverChecklist: (id, payload = {}) => apiRequest(`/api/drivers/${id}/checklist`, { method: 'POST', body: payload }),
  estimateCarpool: (payload) => apiRequest('/api/carpools/estimate', { method: 'POST', body: payload }),
  publishCarpool: (payload) => apiRequest('/api/carpools', { method: 'POST', body: payload }),
  carpoolAction: (id, action, payload = {}) => apiRequest(`/api/carpools/${id}/${action}`, { method: 'POST', body: payload }),
  createCarpoolRequest: (payload) => apiRequest('/api/carpools/requests', { method: 'POST', body: payload }),
  matchCarpoolRequest: (id) => apiRequest(`/api/carpools/requests/${id}/match`, { method: 'POST', body: {} }),
  createTravelBooking: (payload) => apiRequest('/api/travel/bookings', { method: 'POST', body: payload }),
  cancelTravelBooking: (id) => apiRequest(`/api/travel/bookings/${id}/cancel`, { method: 'POST', body: {} }),
  issueTravelPnr: (id, payload) => apiRequest(`/api/travel/bookings/${id}/issue-pnr`, { method: 'POST', body: payload }),
  checkPnrStatus: (pnr) => apiRequest(`/api/travel/pnr-status?pnr=${encodeURIComponent(pnr)}`),
  getTravelFlights: (params = '') => apiRequest(`/api/travel/flights${params ? '?' + params : ''}`),
  getTravelpayoutsDeals: () => apiRequest('/api/travel/partner-hub-deals'),
  searchBookingHotels: (params = '') => apiRequest(`/api/travel/booking-hotels${params ? '?' + params : ''}`),
  listProperties: (params = '') => apiRequest(`/api/properties${params ? '?' + params : ''}`),
  createProperty: (payload) => apiRequest('/api/properties', { method: 'POST', body: payload }),
  inquireProperty: (id, payload) => apiRequest(`/api/properties/${id}/inquire`, { method: 'POST', body: payload }),
  updatePropertyStatus: (id, payload) => apiRequest(`/api/properties/${id}/status`, { method: 'PATCH', body: payload }),
  cancelPropertyInquiry: (id) => apiRequest(`/api/properties/inquiries/${id}/cancel`, { method: 'POST', body: {} }),
  listPartnerListings: (params = '') => apiRequest(`/api/partners/listings${params ? '?' + params : ''}`),
  createPartnerListing: (payload) => apiRequest('/api/partners/listings', { method: 'POST', body: payload }),
  updatePartnerListing: (id, payload) => apiRequest(`/api/partners/listings/${id}`, { method: 'PATCH', body: payload }),
  verifyPartnerListing: (id, payload) => apiRequest(`/api/partners/listings/${id}/verify`, { method: 'PATCH', body: payload }),
  cityHubCatalog: () => apiRequest('/api/cityhub/catalog'),
  aiPlanner: (prompt) => apiRequest('/api/cityhub/ai-planner', { method: 'POST', body: { prompt } }),
  createCityOrder: (payload) => apiRequest('/api/cityhub/orders', { method: 'POST', body: payload }),
  cancelCityOrder: (id) => apiRequest(`/api/cityhub/orders/${id}/cancel`, { method: 'POST', body: {} }),
  toggleFavorite: (payload) => apiRequest('/api/cityhub/favorites/toggle', { method: 'POST', body: payload }),
  createPriceAlert: (payload) => apiRequest('/api/cityhub/price-alerts', { method: 'POST', body: payload }),
  removePriceAlert: (id) => apiRequest(`/api/cityhub/price-alerts/${id}/remove`, { method: 'POST', body: {} }),
  saveMedicalLocker: (payload) => apiRequest('/api/cityhub/medical-locker', { method: 'POST', body: payload }),
  applyStudentGig: (payload) => apiRequest('/api/cityhub/student-apply', { method: 'POST', body: payload }),
  saveGstProfile: (payload) => apiRequest('/api/cityhub/gst-profile', { method: 'POST', body: payload }),
  createDispute: (payload) => apiRequest('/api/cityhub/disputes', { method: 'POST', body: payload }),
  applyReferral: (payload) => apiRequest('/api/cityhub/referral/apply', { method: 'POST', body: payload }),
  postRoommate: (payload) => apiRequest('/api/cityhub/roommates', { method: 'POST', body: payload }),
  closeRoommate: (id) => apiRequest(`/api/cityhub/roommates/${id}/close`, { method: 'POST', body: {} }),
  updateSettings: (payload) => apiRequest('/api/admin/settings', { method: 'PATCH', body: payload }),
  createPromo: (payload) => apiRequest('/api/admin/promos', { method: 'POST', body: payload }),
  togglePromo: (code, active) => apiRequest(`/api/admin/promos/${encodeURIComponent(code)}`, { method: 'PATCH', body: { active } }),
  resolveSos: (id) => apiRequest(`/api/admin/sos/${id}/resolve`, { method: 'POST', body: {} }),
  resolveDispute: (id, payload = {}) => apiRequest(`/api/admin/disputes/${id}/resolve`, { method: 'POST', body: payload }),
  adminCancelRide: (id, payload = {}) => apiRequest(`/api/admin/rides/${id}/cancel`, { method: 'POST', body: payload }),
  resetDb: () => apiRequest('/api/admin/reset', { method: 'POST', body: {} })
};
