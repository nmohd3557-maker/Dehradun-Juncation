const crypto = require('crypto');
const { logger } = require('../../shared-config');

function getPaymentProvider() {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    return 'razorpay';
  }
  return 'local_sandbox';
}

async function createGatewayOrder({ amountInr, receipt, method = 'upi', purpose = 'booking_checkout' }) {
  const provider = getPaymentProvider();
  if (provider === 'razorpay') {
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: Math.round(Number(amountInr) * 100),
        currency: 'INR',
        receipt,
        notes: { method, purpose, city: 'Dehradun' }
      })
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Razorpay order creation failed (${res.status}): ${txt}`);
    }
    const order = await res.json();
    return {
      provider: 'razorpay',
      gatewayOrderId: order.id,
      keyId: process.env.RAZORPAY_KEY_ID
    };
  }

  return {
    provider: 'local_sandbox',
    gatewayOrderId: `order_dj_${crypto.randomBytes(5).toString('hex')}`,
    keyId: 'rzp_test_dehradun_sandbox'
  };
}

function verifyRazorpayPaymentSignature({ orderId, paymentId, signature }) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  const a = Buffer.from(String(signature));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

logger.debug(`Payment gateway adapter initialized (${getPaymentProvider()})`);

module.exports = {
  getPaymentProvider,
  createGatewayOrder,
  verifyRazorpayPaymentSignature
};
