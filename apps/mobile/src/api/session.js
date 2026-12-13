import { mobileApi, setMobileToken } from './client';

export async function ensureMobileUserId() {
  const boot = await mobileApi('/api/bootstrap');
  if (boot.currentUser?.id) return boot.currentUser.id;
  const sess = await mobileApi('/api/auth/demo-session', { method: 'POST', body: {} });
  if (sess.token) setMobileToken(sess.token);
  return sess.user.id;
}

export async function placeMobileCityOrder({ orderType, optionId, units = 1, paymentMethod = 'upi' }) {
  const userId = await ensureMobileUserId();
  const res = await mobileApi('/api/cityhub/orders', {
    method: 'POST',
    body: { userId, orderType, optionId, units, paymentMethod }
  });
  return res.order;
}
