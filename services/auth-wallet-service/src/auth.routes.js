const { uid } = require('../../../packages/db/src/db');
const { NODES } = require('../../mobility-service/src/mapEngine');
const { NODE_ENV, ADMIN_PASSCODE } = require('../../../packages/shared-config/src/env');
const { BadRequestError, ForbiddenError, NotFoundError, TooManyRequestsError } = require('../../api-gateway/src/core/appError');
const { signToken, generateOtp } = require('./auth.service');
const { sendOtpSms } = require('../../../packages/integrations');
const { requireSelfOrAdmin } = require('../../api-gateway/src/middleware/authMiddleware');

function setSessionCookie(res, token) {
  if (!res || typeof res.setHeader !== 'function') return;
  const maxAge = 86400 * 7;
  const secureFlag = NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `dj_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secureFlag}`);
}

function clearSessionCookie(res) {
  if (!res || typeof res.setHeader !== 'function') return;
  res.setHeader('Set-Cookie', 'dj_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
}

function validateEmergencyContact(ec) {
  if (!ec || typeof ec !== 'object') throw new BadRequestError('Invalid emergencyContact.');
  return {
    name: String(ec.name || 'Emergency Contact').trim().slice(0, 80),
    phone: String(ec.phone || '112').replace(/[^0-9+ -]/g, '').slice(0, 18) || '112'
  };
}

function validateSavedPlaces(places) {
  return places
    .filter(p => p && typeof p === 'object' && typeof p.name === 'string')
    .slice(0, 12)
    .map(p => ({
      id: String(p.id || uid('sp')).slice(0, 32),
      label: String(p.label || 'Place').trim().slice(0, 40),
      icon: String(p.icon || '📍').slice(0, 8),
      nodeId: typeof p.nodeId === 'string' && NODES[p.nodeId] ? p.nodeId : null,
      name: String(p.name).trim().slice(0, 100),
      area: String(p.area || 'Dehradun').trim().slice(0, 80)
    }));
}

function registerAuthRoutes(router, { db, broadcast }) {
  router.post('/auth/login', ({ res, body, json }) => {
    const phone = String(body.phone || '').replace(/\D/g, '').slice(-10);
    const name = String(body.name || '').trim().slice(0, 80);
    const gender = ['female', 'male', 'other'].includes(body.gender) ? body.gender : 'unspecified';
    if (phone.length < 10) throw new BadRequestError('Please enter a valid 10-digit phone number.');

    let user = db.data.users.find(u => u.phone === phone);
    if (!user) {
      user = {
        id: uid('usr'), name: name || `Rider ${phone.slice(-4)}`, phone,
        email: `${phone}@dehradunjunction.local`, role: 'rider', gender, rating: 5.0, totalRides: 0, walletBalance: 1000,
        emergencyContact: { name: 'Emergency Contact', phone: '112' },
        savedPlaces: [
          { id: uid('sp'), label: 'Dehradun Junction', icon: '🚆', nodeId: 'n_station', name: NODES.n_station.name, area: NODES.n_station.area },
          { id: uid('sp'), label: 'Home', icon: '🏠', nodeId: 'n_west_res', name: NODES.n_west_res.name, area: NODES.n_west_res.area },
          { id: uid('sp'), label: 'Work', icon: '💼', nodeId: 'n_tech_hub', name: NODES.n_tech_hub.name, area: NODES.n_tech_hub.area }
        ],
        createdAt: new Date().toISOString()
      };
      db.data.users.push(user);
      db.data.transactions.unshift({ id: uid('txn'), userId: user.id, type: 'credit', amount: 1000, description: 'Welcome Bonus Credit', rideId: null, timestamp: new Date().toISOString() });
      db.save();
    } else {
      if (name && name !== user.name) { user.name = name; db.save(); }
      if (body.gender && ['female', 'male', 'other'].includes(body.gender)) { user.gender = body.gender; db.save(); }
    }

    const token = signToken({ userId: user.id, phone: user.phone, role: user.role });
    setSessionCookie(res, token);
    broadcast('users_updated', { users: db.data.users });
    json({ user, token });
  });

  router.post('/auth/request-otp', async ({ body, json }) => {
    const phone = String(body.phone || '').replace(/\D/g, '').slice(-10);
    if (phone.length < 10) throw new BadRequestError('Please enter a valid 10-digit mobile number.');
    if (!db.data.otpChallenges || typeof db.data.otpChallenges !== 'object') db.data.otpChallenges = {};

    const prev = db.data.otpChallenges[phone];
    if (prev && prev.lockedUntil && Date.now() < prev.lockedUntil) {
      throw new TooManyRequestsError('Too many failed OTP attempts. Try again after 15 minutes.');
    }

    const otp = generateOtp();
    db.data.otpChallenges[phone] = { otp, expiresAt: Date.now() + 300000, attempts: 0, lockedUntil: 0 };
    db.save();
    const smsResult = await sendOtpSms({ phone, otp });
    json({
      ok: true,
      phone,
      provider: smsResult.provider,
      ...(NODE_ENV !== 'production' ? { demoOtp: otp } : {}),
      expiresSec: 300
    });
  });

  router.post('/auth/verify-otp', ({ res, body, json }) => {
    const phone = String(body.phone || '').replace(/\D/g, '').slice(-10);
    const otp = String(body.otp || '').trim();
    const name = String(body.name || '').trim().slice(0, 80);
    if (phone.length < 10 || otp.length !== 4) {
      throw new BadRequestError('10-digit mobile number and 4-digit OTP are required.');
    }
    if (!db.data.otpChallenges || typeof db.data.otpChallenges !== 'object') db.data.otpChallenges = {};
    const challenge = db.data.otpChallenges[phone];
    if (!challenge || Date.now() > challenge.expiresAt) {
      throw new BadRequestError('OTP expired or not requested. Please request a new OTP.');
    }
    if (challenge.lockedUntil && Date.now() < challenge.lockedUntil) {
      throw new TooManyRequestsError('Too many failed OTP attempts. Account temporarily locked for 15 minutes.');
    }
    if (challenge.otp !== otp) {
      challenge.attempts = (challenge.attempts || 0) + 1;
      if (challenge.attempts >= 5) {
        challenge.lockedUntil = Date.now() + 900000;
        db.save();
        throw new TooManyRequestsError('5 wrong OTP attempts. Locked for 15 minutes.');
      }
      db.save();
      throw new ForbiddenError(`Invalid 4-digit OTP (${5 - challenge.attempts} tries left).`);
    }
    delete db.data.otpChallenges[phone];

    let user = db.data.users.find(u => u.phone === phone);
    if (!user) {
      user = {
        id: uid('usr'), name: name || `Rider ${phone.slice(-4)}`, phone,
        email: `${phone}@dehradunjunction.local`, role: 'rider', gender: 'unspecified', rating: 5.0, totalRides: 0, walletBalance: 1000,
        emergencyContact: { name: 'Emergency Contact', phone: '112' },
        savedPlaces: [
          { id: uid('sp'), label: 'Dehradun Junction', icon: '🚆', nodeId: 'n_station', name: NODES.n_station.name, area: NODES.n_station.area },
          { id: uid('sp'), label: 'Home', icon: '🏠', nodeId: 'n_west_res', name: NODES.n_west_res.name, area: NODES.n_west_res.area }
        ],
        otpVerified: true,
        createdAt: new Date().toISOString()
      };
      db.data.users.push(user);
      db.data.transactions.unshift({ id: uid('txn'), userId: user.id, type: 'credit', amount: 1000, description: 'OTP Signup Welcome Bonus', rideId: null, timestamp: new Date().toISOString() });
    } else {
      user.otpVerified = true;
      if (name && name !== user.name) user.name = name;
    }
    db.saveImmediate();
    const token = signToken({ userId: user.id, phone: user.phone, role: user.role });
    setSessionCookie(res, token);
    broadcast('users_updated', { users: db.data.users, transactions: db.data.transactions });
    json({ user, token });
  });

  router.post('/auth/logout', ({ res, json }) => {
    clearSessionCookie(res);
    json({ ok: true });
  });

  router.post('/auth/demo-session', ({ res, body, json }) => {
    if (NODE_ENV === 'production') throw new ForbiddenError('Demo sessions disabled in production.');
    const requestedId = String(body.userId || '').trim();
    const user = (requestedId ? db.data.users.find(u => u.id === requestedId && u.role !== 'admin') : null)
      || db.data.users.find(u => u.role !== 'admin');
    if (!user) throw new NotFoundError('Demo rider user not found.');
    const token = signToken({ userId: user.id, phone: user.phone, role: 'rider' });
    setSessionCookie(res, token);
    json({ user, token });
  });

  router.post('/auth/admin-login', ({ res, body, json }) => {
    const passcode = String(body.passcode || '').trim();
    if (!passcode || passcode !== ADMIN_PASSCODE) throw new ForbiddenError('Invalid admin passcode.');
    let admin = db.data.users.find(u => u.role === 'admin');
    if (!admin) {
      admin = {
        id: 'usr_admin', name: 'Ops Controller (Dehradun)', phone: '9000000000',
        email: 'ops@dehradunjunction.local', role: 'admin', gender: 'unspecified',
        rating: 5.0, totalRides: 0, walletBalance: 0,
        emergencyContact: { name: 'Control Room', phone: '112' },
        savedPlaces: [], createdAt: new Date().toISOString()
      };
      db.data.users.push(admin);
      db.save();
    }
    const token = signToken({ userId: admin.id, phone: admin.phone, role: 'admin' });
    setSessionCookie(res, token);
    json({ user: admin, token });
  });

  router.patch('/users/:id', (ctx) => {
    const { params, body, json } = ctx;
    requireSelfOrAdmin(ctx, params.id);
    const user = db.data.users.find(u => u.id === params.id);
    if (!user) throw new NotFoundError('User not found.');
    if (body.name) user.name = String(body.name).trim().slice(0, 80);
    if (body.email) user.email = String(body.email).trim().slice(0, 120);
    if (['female', 'male', 'other'].includes(body.gender)) user.gender = body.gender;
    if (body.emergencyContact !== undefined) user.emergencyContact = validateEmergencyContact(body.emergencyContact);
    if (Array.isArray(body.savedPlaces)) user.savedPlaces = validateSavedPlaces(body.savedPlaces);
    db.save();
    broadcast('users_updated', { users: db.data.users });
    json({ user });
  });
}

module.exports = { registerAuthRoutes };
