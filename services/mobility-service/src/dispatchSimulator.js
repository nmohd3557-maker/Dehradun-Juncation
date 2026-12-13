const { NODES, ADJ, computeRoute, interpolatePolyline } = require('./mapEngine');
const { uid } = require('../../../packages/db/src/db');
const { SIMULATOR_TICK_MS } = require('../../../packages/shared-config/src/env');

class DispatchSimulator {
  constructor(db, broadcast) {
    this.db = db;
    this.broadcast = broadcast;
    this.driverRoamState = new Map();
    this.timer = null;
  }

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => this.tick(), SIMULATOR_TICK_MS);
  }

  stop() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  }

  assignDriverToRide(ride, driver) {
    if (!ride || !driver || ride.status !== 'searching') return false;
    const approach = computeRoute({ x: driver.x, y: driver.y, nodeId: driver.nodeId }, ride.pickup);
    const approachKm = approach ? approach.distanceKm : 1.2;
    const pickupEtaMin = Math.max(1, Math.round((approachKm / 30) * 60));

    ride.driverId = driver.id;
    ride.driverSnapshot = {
      name: driver.name, phone: driver.phone, vehicleType: driver.vehicleType,
      vehicleModel: driver.vehicleModel, vehicleNumber: driver.vehicleNumber,
      vehicleColor: driver.vehicleColor, rating: driver.rating, isBot: !!driver.isBot
    };
    ride.status = 'accepted';
    ride.acceptedAt = new Date().toISOString();
    ride.approachPoints = approach ? approach.points : [{ x: driver.x, y: driver.y }, { x: ride.pickup.x, y: ride.pickup.y }];
    ride.approachProgress = 0;
    ride.pickupEtaMin = pickupEtaMin;
    driver.status = 'assigned';
    driver.currentRideId = ride.id;

    ride.chat.push({
      id: uid('msg'), sender: 'driver', senderName: driver.name,
      text: `Hi ${ride.riderName.split(' ')[0]}! I'm on my way to ${ride.pickup.name} in my ${driver.vehicleColor} ${driver.vehicleModel} (${driver.vehicleNumber}).`,
      timestamp: new Date().toISOString()
    });

    this.db.save();
    this.broadcast('ride_updated', { ride });
    this.broadcast('drivers_updated', { drivers: this.db.data.drivers });
    return true;
  }

  completeRide(ride) {
    if (!ride || ride.status === 'completed' || ride.status === 'cancelled') return;
    const driver = this.db.data.drivers.find(d => d.id === ride.driverId);
    const rider = this.db.data.users.find(u => u.id === ride.riderId);

    ride.status = 'completed';
    ride.progress = 1;
    ride.remainingKm = 0;
    ride.etaMin = 0;
    ride.completedAt = new Date().toISOString();

    if (ride.paymentMethod === 'wallet' && rider) {
      if (rider.walletBalance >= ride.finalFare) {
        rider.walletBalance = Math.round((rider.walletBalance - ride.finalFare) * 100) / 100;
        ride.paymentStatus = 'paid';
        this.db.data.transactions.unshift({
          id: uid('txn'), userId: rider.id, type: 'debit', amount: ride.finalFare,
          description: `Ride to ${ride.dropoff.name} (#${ride.id})`, rideId: ride.id, timestamp: new Date().toISOString()
        });
      } else {
        ride.paymentMethod = 'cash';
        ride.paymentStatus = 'paid';
      }
    } else {
      ride.paymentStatus = 'paid';
    }

    if (rider) rider.totalRides = (rider.totalRides || 0) + 1;

    if (driver) {
      const driverCut = Math.round(ride.finalFare * 0.8);
      driver.earningsToday = (driver.earningsToday || 0) + driverCut;
      driver.totalEarnings = (driver.totalEarnings || 0) + driverCut;
      driver.tripsToday = (driver.tripsToday || 0) + 1;
      driver.totalTrips = (driver.totalTrips || 0) + 1;
      driver.status = 'idle';
      driver.currentRideId = null;
      driver.x = ride.dropoff.x;
      driver.y = ride.dropoff.y;
      driver.nodeId = ride.dropoff.nodeId;
    }

    this.db.save();
    this.broadcast('ride_updated', { ride });
    this.broadcast('state_sync', this.getPublicState());
  }

  getPublicState() {
    return {
      drivers: this.db.data.drivers, rides: this.db.data.rides,
      settings: this.db.data.settings, promos: this.db.data.promos, sosAlerts: this.db.data.sosAlerts
    };
  }

  tick() {
    let dirty = false;
    const now = Date.now();
    const { drivers, rides, settings } = this.db.data;

    for (const ride of rides) {
      if (ride.status === 'scheduled' && ride.scheduledFor && new Date(ride.scheduledFor).getTime() <= now) {
        ride.status = 'searching';
        ride.searchStartedAt = now;
        dirty = true;
        this.broadcast('ride_updated', { ride });
      }
    }

    if (settings.autoBotDriver) {
      for (const ride of rides) {
        if (ride.status === 'searching') {
          const startedAt = ride.searchStartedAt || new Date(ride.createdAt).getTime();
          if (now - startedAt >= 3800) {
            let candidates = drivers.filter(d => d.isBot && d.online && d.status === 'idle' && d.vehicleType === ride.vehicleType);
            if (candidates.length === 0) candidates = drivers.filter(d => d.isBot && d.online && d.status === 'idle');
            if (candidates.length > 0) {
              candidates.sort((a, b) => Math.hypot(a.x - ride.pickup.x, a.y - ride.pickup.y) - Math.hypot(b.x - ride.pickup.x, b.y - ride.pickup.y));
              this.assignDriverToRide(ride, candidates[0]);
              dirty = true;
            }
          }
        }
      }
    }

    for (const ride of rides) {
      if (ride.status === 'accepted' && ride.driverId) {
        const driver = drivers.find(d => d.id === ride.driverId);
        if (!driver) continue;
        if (!driver.isBot && ride.autoDrive === false) continue;
        const pts = ride.approachPoints && ride.approachPoints.length > 1
          ? ride.approachPoints : [{ x: driver.x, y: driver.y }, { x: ride.pickup.x, y: ride.pickup.y }];

        ride.approachProgress = Math.min(1, (ride.approachProgress || 0) + 0.14);
        const pos = interpolatePolyline(pts, ride.approachProgress);
        driver.x = Math.round(pos.x * 10) / 10;
        driver.y = Math.round(pos.y * 10) / 10;
        driver.heading = pos.heading;
        ride.pickupEtaMin = Math.max(0, Math.ceil((1 - ride.approachProgress) * 4));

        if (ride.approachProgress >= 1) {
          ride.status = 'arrived';
          ride.arrivedAt = new Date().toISOString();
          driver.status = 'arrived';
          driver.x = ride.pickup.x;
          driver.y = ride.pickup.y;
          driver.nodeId = ride.pickup.nodeId;
          ride.chat.push({
            id: uid('msg'), sender: 'driver', senderName: driver.name,
            text: `I have arrived at ${ride.pickup.name}! Please share your 4-digit start OTP shown on your screen to begin the ride.`,
            timestamp: new Date().toISOString()
          });
          this.broadcast('ride_updated', { ride });
        }
        dirty = true;
      }
    }

    for (const ride of rides) {
      if (ride.status === 'in_progress' && ride.driverId) {
        const driver = drivers.find(d => d.id === ride.driverId);
        if (!driver) continue;
        const pts = ride.routePoints || [];
        const step = Math.max(0.045, Math.min(0.095, 0.38 / Math.max(3, ride.distanceKm)));
        ride.progress = Math.min(1, (ride.progress || 0) + step);
        const pos = interpolatePolyline(pts, ride.progress);
        driver.x = Math.round(pos.x * 10) / 10;
        driver.y = Math.round(pos.y * 10) / 10;
        driver.heading = pos.heading;
        ride.remainingKm = Math.max(0, Number(((1 - ride.progress) * ride.distanceKm).toFixed(2)));
        ride.etaMin = Math.max(0, Math.ceil((1 - ride.progress) * ride.durationMin));

        if (ride.progress >= 1) this.completeRide(ride);
        else {
          this.broadcast('ride_progress', {
            rideId: ride.id, progress: ride.progress, remainingKm: ride.remainingKm,
            etaMin: ride.etaMin, driverPos: { x: driver.x, y: driver.y, heading: driver.heading }
          });
        }
        dirty = true;
      }
    }

    for (const driver of drivers) {
      if (!driver.isBot || !driver.online || driver.status !== 'idle') continue;
      let roam = this.driverRoamState.get(driver.id);
      if (!roam) {
        const startNode = NODES[driver.nodeId] ? driver.nodeId : 'n_connaught';
        const neighbors = ADJ[startNode] || [];
        const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
        if (!pick) continue;
        roam = { fromId: startNode, toId: pick.to, progress: Math.random() * 0.5, speed: 0.06 + Math.random() * 0.05 };
        this.driverRoamState.set(driver.id, roam);
      }

      roam.progress += roam.speed;
      const fromN = NODES[roam.fromId], toN = NODES[roam.toId];
      if (!fromN || !toN) continue;

      if (roam.progress >= 1) {
        driver.nodeId = roam.toId; driver.x = toN.x; driver.y = toN.y;
        const neighbors = (ADJ[roam.toId] || []).filter(n => n.to !== roam.fromId);
        const pool = neighbors.length > 0 ? neighbors : ADJ[roam.toId];
        const next = pool[Math.floor(Math.random() * pool.length)];
        if (next) { roam.fromId = roam.toId; roam.toId = next.to; roam.progress = 0; }
      } else {
        driver.x = Math.round((fromN.x + (toN.x - fromN.x) * roam.progress) * 10) / 10;
        driver.y = Math.round((fromN.y + (toN.y - fromN.y) * roam.progress) * 10) / 10;
        driver.heading = Math.atan2(toN.y - fromN.y, toN.x - fromN.x);
      }
    }

    this.broadcast('fleet_tick', {
      drivers: drivers.map(d => ({
        id: d.id, name: d.name, vehicleType: d.vehicleType, vehicleModel: d.vehicleModel,
        vehicleNumber: d.vehicleNumber, online: d.online, status: d.status,
        x: d.x, y: d.y, heading: d.heading, isBot: d.isBot, currentRideId: d.currentRideId
      }))
    });

    if (dirty) this.db.save();
  }
}

module.exports = { DispatchSimulator };
