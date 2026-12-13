const { logger } = require('../../shared-config');

function getNotificationProvider() {
  if (process.env.MSG91_AUTH_KEY) return 'msg91';
  return 'local_sandbox';
}

async function sendOtpSms({ phone, otp }) {
  const provider = getNotificationProvider();
  if (provider === 'msg91' && process.env.MSG91_OTP_TEMPLATE_ID) {
    try {
      const res = await fetch('https://control.msg91.com/api/v5/otp', {
        method: 'POST',
        headers: {
          authkey: process.env.MSG91_AUTH_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          template_id: process.env.MSG91_OTP_TEMPLATE_ID,
          mobile: `91${phone}`,
          otp
        })
      });
      return { provider: 'msg91', delivered: res.ok };
    } catch (err) {
      logger.warn('MSG91 OTP dispatch failed', { message: err.message });
      return { provider: 'msg91', delivered: false };
    }
  }

  logger.info(`[SANDBOX SMS] OTP generated for +91-${phone}`);
  return { provider: 'local_sandbox', delivered: true };
}

async function sendBookingConfirmation({ phone, bookingId, summary }) {
  const provider = getNotificationProvider();
  logger.info(`[${provider.toUpperCase()} TICKET] Confirmation queued for +91-${phone} (${bookingId}: ${summary})`);
  return { provider, queued: true };
}

module.exports = {
  getNotificationProvider,
  sendOtpSms,
  sendBookingConfirmation
};
