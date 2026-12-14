import { API } from '../../core/apiClient.js?v=38';
import { playChime } from '../../core/sound.js?v=4';
import { escapeHtml } from '../../core/utils.js?v=4';
import {
  downloadReceiptHtml,
  startVoiceRecognition,
  renderRentalsPage,
  renderRentalDetailPage,
  renderVikramPage,
  renderVikramDetailPage,
  renderFoodPage,
  renderFoodDetailPage,
  renderShiftingPage,
  renderLiveAlertsPage,
  renderTiffinPassPage,
  renderSavedHubPage,
  renderAiPlannerPage,
  renderMedicalExtraBlock,
  renderCityOrderDetailPage,
  bindCityHubEvents
} from '../city-superapp/cityHubPages.js?v=35';
import {
  renderMedicalServicesStrip,
  renderMedAmbulancePage,
  renderMedDoctorsPage,
  renderMedDiagnosticsPage,
  renderMedPharmacyPage,
  renderMedBloodBankPage,
  renderMedInsurancePage,
  renderMedAttendantPage,
  bindMedicalCareEvents
} from '../medical-care/medicalCarePages.js?v=32';
import {
  renderMedBedsCostPage,
  renderMedSymptomPage,
  renderMedPhysioPage,
  renderMedAyurvedaPage,
  renderMedMaternityVaxPage,
  renderMedSpecialtyClinicsPage,
  renderMedLockerPage,
  bindMedicalCare2Events
} from '../medical-care/medicalCarePages2.js?v=33';
import {
  renderStudentServicesStrip,
  renderStuPgFinderPage,
  renderStuAdmissionsPage,
  renderStuLibrariesPage,
  renderStuBazaarPage,
  renderStuScholarshipsPage,
  renderStuInternshipsPage,
  renderStuFresherGuidePage,
  bindStudentHubEvents
} from '../student-campus/studentHubPages.js?v=34';
import {
  renderExploreToolsStrip,
  renderPropertyToolsStrip,
  renderExpAdventurePage,
  renderExpCampingPage,
  renderExpPermitsPage,
  renderExpCharDhamPage,
  renderPropEmiStampPage,
  renderPropCircleRatesPage,
  renderPropRentAgreementPage,
  renderPropYieldEstimatorPage,
  bindExplorePropertyEvents
} from '../holidays-explore/explorePropertyPages.js?v=33';
import {
  renderTravelToolsStrip,
  renderTrvHourlyStaysPage,
  renderTrvOutstationCabsPage,
  renderTrvHolidayPackagesPage,
  renderTrvIsbtGuidePage,
  renderTrvStationAirportPage,
  renderTrvDealsCouponsPage,
  renderTrvRefundPolicyPage,
  bindTravelPlusEvents
} from '../travel-supply/travelPlusPages.js?v=29';
import {
  renderTrvWorkationPetsPage,
  renderTrvTrainGuidePage,
  renderTrvGroupFleetPage,
  renderTrvHighwayTollsPage,
  renderTrvStayChecklistPage,
  renderTrvRewardsPassPage,
  renderTrvGstExpensePage,
  bindTravelPlus2Events
} from '../travel-supply/travelPlusPages2.js?v=34';
import { renderPartnerHubPage, bindPartnerHubEvents } from './partnerPortalPage.js?v=2';
import {
  renderHubWalletPage,
  renderHubProfileReferPage,
  renderSosDisputePage,
  bindAccountSupportEvents
} from './accountSupportPages.js?v=33';
import {
  renderParcelPage,
  renderExpRoadWeatherPage,
  renderExpEventsCalendarPage,
  renderPropMyInquiriesPage,
  renderPropLocalitiesPage,
  renderCityParkingTrafficPage,
  renderCityGovtDirectoryPage,
  renderTrvPnrLookupPage,
  renderStuRoommatePage,
  renderStuCampusBusPage,
  renderHubNotificationsPage,
  renderMedSeniorCarePage,
  renderCityPetCarePage,
  renderBizCorporatePage,
  renderPropOwnerDashboardPage,
  renderHubOfflinePackPage,
  renderSosFaqsPage,
  renderMedAltitudeFirstAidPage,
  renderHubAllServicesPage,
  renderAuthOtpLoginPage,
  bindCityExtrasEvents
} from '../city-superapp/cityExtrasPages.js?v=36';
import {
  renderSvcCarpoolHubPage,
  renderSvcCabHubPage,
  renderSvcBusHubPage,
  renderSvcTrainHubPage,
  renderSvcHeliHubPage,
  renderSvcHotelHubPage,
  renderSvcBusSeatmapPage,
  renderSvcTrainStatusPage,
  renderSvcHeliManifestPage,
  renderSvcHotelComparePage,
  renderSvcFlightHubPage,
  bindQuickServiceEvents
} from '../travel-supply/quickServicePages.js?v=46';

const TRAVEL_HERO_IMAGES = {
  bus: '/assets/hub/travel_bus.svg',
  train: '/assets/hub/travel_train.svg',
  helicopter: '/assets/hub/travel_heli.svg',
  hotel: '/assets/hub/travel_hotel.svg'
};

export class HubController {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('hubView');
    this.screen = 'home';
    this.lang = 'en';

    this.homeSearch = '';
    this.walletFilter = 'all';
    this.bookingsFilter = 'all';
    this.checkoutPromo = '';
    this.pnrQuery = '';
    this.faqQuery = '';
    this.allSvcQuery = '';
    this.otpPendingPhone = '';
    this.otpDemoHint = '';
    this.svcCpQuery = '';
    this.svcCpLadies = false;
    this.svcBusFilter = 'All';
    this.svcBusSeat = 'Window 1A';
    this.svcTrainFilter = 'All';
    this.svcHeliWeight = 72;
    this.svcHotelFilter = 'All';
    this.svcBusSelectedId = 'bus_1';
    this.svcBusPickedSeats = ['1A'];
    this.svcTrainHaltId = '22457';
    this.medFilter = 'All';
    this.medDocFilter = 'All';
    this.selectedHospitalId = null;
    this.medDetailTab = 'overview';

    this.colFilter = 'All';
    this.stuPgBelt = 'All';
    this.selectedCollegeId = null;

    this.exploreTab = 'city';
    this.exploreSearch = '';
    this.exploreMood = 'all';
    this.tripMode = 'oneway';
    try {
      this.savedPlaces = new Set(JSON.parse(localStorage.getItem('dj_saved_places') || '[]'));
    } catch { this.savedPlaces = new Set(); }
    this.selectedPlaceId = null;
    this.selectedHubId = null;
    this.selectedItineraryId = null;
    this.showAllCityPlaces = false;

    this.propListingFilter = 'all';
    this.propTypeFilter = 'all';
    this.propSearch = '';
    this.selectedPropertyId = null;
    this.propCalc = { amount: 4500000, rate: 8.5, years: 20, buyerType: 'female' };
    this.rentDraft = { landlord: 'Rajesh Negi', tenant: 'Rahul Sharma', rent: 16500, deposit: 33000, address: 'Sahastradhara Road, Dehradun' };
    this.yieldCalc = { price: 4500000, monthlyRent: 24000, annualMaint: 18000 };

    this.travelService = 'carpool';
    this.travelPickup = '';
    this.travelDrop = '';
    this.travelDate = new Date().toISOString().slice(0, 10);
    this.travelTime = '08:00';
    this.travelSeats = 1;
    this.showTravelOptions = true;
    this.selectedTravelOpt = null; // { svc, id }

    this.selectedBookingId = null;
    this.selectedRideId = null;

    this.rentalCatFilter = 'All';
    this.selectedRentalId = null;
    this.rentalUnits = 24;
    this.selectedVikramId = null;
    this.selectedFoodId = null;
    this.selectedCityOrderId = null;
    this.aiPrompt = '';
    this.aiPlanResult = null;

    this.checkoutItem = null;
    this.checkoutPay = 'upi';
    this.lastConfirmedBooking = null;
    this._lastAnimKey = null;
  }

  t(enText, hiText) {
    return this.lang === 'hi' ? hiText : enText;
  }

  navigate(screen) {
    this.screen = screen;
    if (this.app.mode === 'home') this.app.syncRouteHash(true);
    this.syncMapOverlay();
    this.render();
    this.scrollTopSmooth();
  }

  toggleLang() {
    this.lang = this.lang === 'en' ? 'hi' : 'en';
    this.render();
  }

  scrollTopSmooth() {
    document.getElementById('sidePanel')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  syncMapOverlay() {
    if (this.app.mode !== 'home') return;
    const nodes = this.app.state.map?.nodes || {};
    const station = nodes.n_station;
    let targetNode = null, targetName = null;

    if (this.screen === 'medical_detail' && this.selectedHospitalId) {
      const h = (this.app.state.hospitals || []).find(x => x.id === this.selectedHospitalId);
      if (h && nodes[h.nodeId]) { targetNode = nodes[h.nodeId]; targetName = h.name; }
    } else if (this.screen === 'student_detail' && this.selectedCollegeId) {
      const c = (this.app.state.colleges || []).find(x => x.id === this.selectedCollegeId);
      if (c && nodes[c.nodeId]) { targetNode = nodes[c.nodeId]; targetName = c.name; }
    }

    this.app.mapRenderer.setRouteOverlay({
      pickup: station ? { nodeId: station.id, x: station.x, y: station.y, name: station.name, area: station.area } : null,
      stop: null,
      dropoff: targetNode ? { nodeId: targetNode.id, x: targetNode.x, y: targetNode.y, name: targetName, area: targetNode.area } : null,
      routePoints: station && targetNode ? [{ x: station.x, y: station.y }, { x: targetNode.x, y: targetNode.y }] : [],
      approachPoints: [],
      highlightDriverId: null
    });
  }

  resetAnim() {
    this._lastAnimKey = null;
  }

  getBackgroundGroup(animGroup) {
    if (animGroup === 'anim-medical') return 'medical';
    if (animGroup === 'anim-student') return 'student';
    if (animGroup === 'anim-explore' || animGroup === 'anim-scenic-page') return 'explore';
    if (animGroup === 'anim-travel' || animGroup === 'anim-checkout' || animGroup === 'anim-bookings') return 'travel';
    if (animGroup === 'anim-success') return 'success';
    if (animGroup === 'anim-sos') return 'sos';
    if (animGroup === 'anim-property') return 'property';
    return 'home';
  }

  getBackgroundMotionHtml(animGroup) {
    const bgGroup = this.getBackgroundGroup(animGroup);
    if (bgGroup === 'medical') {
      return `
        <div class="hub-bg-motion bg-medical" aria-hidden="true">
          <div class="bg-orb a"></div><div class="bg-orb b"></div>
          <svg class="bg-ecg-svg" viewBox="0 0 900 120" preserveAspectRatio="none">
            <path class="bg-ecg-path" d="M0,65 L140,65 L170,65 L192,22 L214,104 L236,14 L256,82 L274,65 L450,65 L480,65 L502,24 L524,102 L546,16 L566,80 L584,65 L760,65 L785,32 L804,95 L822,22 L840,74 L856,65 L900,65"/>
            <path class="bg-ecg-path echo" d="M0,78 L190,78 L218,38 L240,108 L262,28 L280,88 L298,78 L510,78 L538,40 L558,106 L580,30 L598,86 L615,78 L900,78"/>
          </svg>
          <span class="bg-float-glyph" style="left:12%; color:#ef4444; animation-delay:0s;">✚</span>
          <span class="bg-float-glyph" style="left:28%; color:#14b8a6; animation-delay:2.2s;">🩺</span>
          <span class="bg-float-glyph" style="left:76%; color:#ef4444; animation-delay:4.1s;">✚</span>
          <span class="bg-float-glyph" style="left:88%; color:#14b8a6; animation-delay:6.4s;">💊</span>
        </div>
      `;
    }
    if (bgGroup === 'student') {
      return `
        <div class="hub-bg-motion bg-student" aria-hidden="true">
          <div class="bg-orb a"></div><div class="bg-orb b"></div><div class="bg-orb c"></div>
          <div class="bg-halo-ring" style="border-color:rgba(56,189,248,0.22);"></div>
          <div class="bg-halo-ring inner" style="border-color:rgba(139,92,246,0.24);"></div>
          <span class="bg-float-glyph" style="left:10%; animation-delay:0.4s;">🎓</span>
          <span class="bg-float-glyph" style="left:24%; animation-delay:3.1s;">📘</span>
          <span class="bg-float-glyph" style="left:78%; animation-delay:1.8s;">✏️</span>
          <span class="bg-float-glyph" style="left:90%; animation-delay:5.2s;">🏛️</span>
        </div>
      `;
    }
    if (bgGroup === 'explore') {
      return `
        <div class="hub-bg-motion bg-explore" aria-hidden="true">
          <div class="bg-orb a"></div><div class="bg-orb b"></div>
          <svg class="bg-mist-svg top-wave" viewBox="0 0 800 180" preserveAspectRatio="none">
            <path fill="rgba(56,189,248,0.18)" d="M0,110 Q140,40 280,95 T560,72 T800,105 L800,0 L0,0 Z"/>
          </svg>
          <svg class="bg-mist-svg" viewBox="0 0 800 220" preserveAspectRatio="none">
            <path fill="rgba(56,189,248,0.20)" d="M0,145 Q130,65 260,125 T540,95 T800,130 L800,220 L0,220 Z"/>
            <path fill="rgba(16,185,129,0.22)" d="M0,175 Q170,105 330,152 T640,125 T800,162 L800,220 L0,220 Z"/>
          </svg>
          <span class="bg-float-glyph" style="left:14%; animation-delay:0s;">🍃</span>
          <span class="bg-float-glyph" style="left:84%; animation-delay:3.5s;">✨</span>
        </div>
      `;
    }
    if (bgGroup === 'travel') {
      return `
        <div class="hub-bg-motion bg-travel" aria-hidden="true">
          <div class="bg-orb a"></div><div class="bg-orb b"></div>
          <svg class="bg-route-svg" viewBox="0 0 900 240" preserveAspectRatio="none">
            <path class="bg-route-path" d="M-20,195 Q210,35 450,125 T920,45"/>
            <path class="bg-route-path secondary" d="M-20,220 Q280,105 510,165 T920,95"/>
          </svg>
          <span class="bg-glider">✈️</span>
          <span class="bg-glider" style="animation-delay:4.5s; font-size:19px;">🚕</span>
        </div>
      `;
    }
    if (bgGroup === 'success') {
      return `
        <div class="hub-bg-motion bg-success" aria-hidden="true">
          <div class="bg-orb a"></div><div class="bg-orb b"></div>
          <span class="bg-spark" style="left:10%; color:#10b981; background:#10b981; animation-delay:0s;"></span>
          <span class="bg-spark" style="left:22%; color:#e5b869; background:#e5b869; animation-delay:0.6s;"></span>
          <span class="bg-spark" style="left:36%; color:#38bdf8; background:#38bdf8; animation-delay:1.2s;"></span>
          <span class="bg-spark" style="left:50%; color:#10b981; background:#10b981; animation-delay:0.4s;"></span>
          <span class="bg-spark" style="left:64%; color:#facc15; background:#facc15; animation-delay:1.8s;"></span>
          <span class="bg-spark" style="left:78%; color:#38bdf8; background:#38bdf8; animation-delay:0.9s;"></span>
          <span class="bg-spark" style="left:90%; color:#10b981; background:#10b981; animation-delay:2.3s;"></span>
        </div>
      `;
    }
    if (bgGroup === 'sos') {
      return `
        <div class="hub-bg-motion bg-sos" aria-hidden="true">
          <div class="bg-orb a"></div><div class="bg-orb b"></div>
          <div class="bg-sos-ring"></div><div class="bg-sos-ring r2"></div><div class="bg-sos-ring r3"></div>
        </div>
      `;
    }
    if (bgGroup === 'property') {
      return `
        <div class="hub-bg-motion bg-property" aria-hidden="true">
          <div class="bg-orb a"></div><div class="bg-orb b"></div><div class="bg-orb c"></div>
          <div class="bg-prop-grid"></div>
          <span class="bg-float-glyph" style="left:12%; animation-delay:0.3s;">🏢</span>
          <span class="bg-float-glyph" style="left:86%; animation-delay:3.8s;">🔑</span>
        </div>
      `;
    }
    return `
      <div class="hub-bg-motion bg-home" aria-hidden="true">
        <div class="bg-orb a"></div><div class="bg-orb b"></div><div class="bg-orb c"></div>
        <div class="bg-halo-ring"></div>
        <div class="bg-halo-ring inner"></div>
        <span class="bg-spark" style="left:15%; color:#10b981; background:#10b981; width:7px; height:7px; animation-duration:6.5s; animation-delay:0.2s;"></span>
        <span class="bg-spark" style="left:83%; color:#e5b869; background:#e5b869; width:7px; height:7px; animation-duration:7.2s; animation-delay:2.1s;"></span>
      </div>
    `;
  }

  syncBackgroundMotion(animGroup) {
    const stage = document.getElementById('hubBgStage');
    if (!stage) return;
    const bgGroup = this.getBackgroundGroup(animGroup);
    if (this._lastBgGroup === bgGroup && stage.children.length > 0) return;
    this._lastBgGroup = bgGroup;
    stage.innerHTML = this.getBackgroundMotionHtml(animGroup);
  }

  render() {
    if (!this.container) return;

    const screenRenderers = {
      home: () => this.renderHome(),
      medical: () => this.renderMedical(),
      medical_detail: () => this.renderMedicalDetail(),
      med_ambulance: () => renderMedAmbulancePage(this),
      med_doctors: () => renderMedDoctorsPage(this),
      med_diagnostics: () => renderMedDiagnosticsPage(this),
      med_pharmacy: () => renderMedPharmacyPage(this),
      med_blood: () => renderMedBloodBankPage(this),
      med_insurance: () => renderMedInsurancePage(this),
      med_attendant: () => renderMedAttendantPage(this),
      med_beds_cost: () => renderMedBedsCostPage(this),
      med_symptom_guide: () => renderMedSymptomPage(this),
      med_physio_rehab: () => renderMedPhysioPage(this),
      med_ayurveda: () => renderMedAyurvedaPage(this),
      med_maternity_vax: () => renderMedMaternityVaxPage(this),
      med_specialty_clinics: () => renderMedSpecialtyClinicsPage(this),
      med_senior_care: () => renderMedSeniorCarePage(this),
      med_altitude_firstaid: () => renderMedAltitudeFirstAidPage(this),
      med_locker: () => renderMedLockerPage(this),
      student: () => this.renderStudent(),
      student_detail: () => this.renderStudentDetail(),
      stu_pg_finder: () => renderStuPgFinderPage(this),
      stu_admissions: () => renderStuAdmissionsPage(this),
      stu_libraries: () => renderStuLibrariesPage(this),
      stu_bazaar: () => renderStuBazaarPage(this),
      stu_scholarships: () => renderStuScholarshipsPage(this),
      stu_internships: () => renderStuInternshipsPage(this),
      stu_fresher_guide: () => renderStuFresherGuidePage(this),
      stu_roommate_finder: () => renderStuRoommatePage(this),
      stu_campus_bus: () => renderStuCampusBusPage(this),
      explore: () => this.renderExplore(),
      exp_adventure: () => renderExpAdventurePage(this),
      exp_camping: () => renderExpCampingPage(this),
      exp_permits: () => renderExpPermitsPage(this),
      exp_chardham: () => renderExpCharDhamPage(this),
      exp_road_weather: () => renderExpRoadWeatherPage(this),
      exp_events_calendar: () => renderExpEventsCalendarPage(this),
      place_detail: () => this.renderPlaceDetail(),
      hub_detail: () => this.renderHubDetail(),
      itinerary_detail: () => this.renderItineraryDetail(),
      property: () => this.renderPropertyHub(),
      prop_emi_stamp: () => renderPropEmiStampPage(this),
      prop_circle_rates: () => renderPropCircleRatesPage(this),
      prop_rent_agreement: () => renderPropRentAgreementPage(this),
      prop_yield_estimator: () => renderPropYieldEstimatorPage(this),
      prop_my_inquiries: () => renderPropMyInquiriesPage(this),
      prop_localities: () => renderPropLocalitiesPage(this),
      prop_owner_dashboard: () => renderPropOwnerDashboardPage(this),
      partner_hub: () => renderPartnerHubPage(this),
      property_detail: () => this.renderPropertyDetail(),
      property_post: () => this.renderPropertyPostPage(),
      travel: () => this.renderTravelHub(),
      travel_detail: () => this.renderTravelDetail(),
      trv_hourly_stays: () => renderTrvHourlyStaysPage(this),
      trv_outstation_cabs: () => renderTrvOutstationCabsPage(this),
      trv_holiday_packages: () => renderTrvHolidayPackagesPage(this),
      trv_isbt_guide: () => renderTrvIsbtGuidePage(this),
      trv_station_airport: () => renderTrvStationAirportPage(this),
      trv_deals_coupons: () => renderTrvDealsCouponsPage(this),
      trv_refund_policy: () => renderTrvRefundPolicyPage(this),
      trv_workation_pets: () => renderTrvWorkationPetsPage(this),
      trv_train_guide: () => renderTrvTrainGuidePage(this),
      trv_group_fleet: () => renderTrvGroupFleetPage(this),
      trv_highway_tolls: () => renderTrvHighwayTollsPage(this),
      trv_stay_checklist: () => renderTrvStayChecklistPage(this),
      trv_rewards_pass: () => renderTrvRewardsPassPage(this),
      trv_gst_expense: () => renderTrvGstExpensePage(this),
      trv_pnr_lookup: () => renderTrvPnrLookupPage(this),
      svc_carpool_hub: () => renderSvcCarpoolHubPage(this),
      svc_cab_hub: () => renderSvcCabHubPage(this),
      svc_bus_hub: () => renderSvcBusHubPage(this),
      svc_train_hub: () => renderSvcTrainHubPage(this),
      svc_heli_hub: () => renderSvcHeliHubPage(this),
      svc_hotel_hub: () => renderSvcHotelHubPage(this),
      svc_bus_seatmap: () => renderSvcBusSeatmapPage(this),
      svc_train_status: () => renderSvcTrainStatusPage(this),
      svc_heli_manifest: () => renderSvcHeliManifestPage(this),
      svc_hotel_compare: () => renderSvcHotelComparePage(this),
      svc_flight_hub: () => renderSvcFlightHubPage(this),
      checkout: () => this.renderCheckout(),
      success: () => this.renderSuccess(),
      my_bookings: () => this.renderMyBookings(),
      booking_detail: () => this.renderBookingDetail(),
      ride_detail: () => this.renderRideDetail(),
      city_order_detail: () => renderCityOrderDetailPage(this),
      rentals: () => renderRentalsPage(this),
      rental_detail: () => renderRentalDetailPage(this),
      vikram: () => renderVikramPage(this),
      vikram_detail: () => renderVikramDetailPage(this),
      food: () => renderFoodPage(this),
      food_detail: () => renderFoodDetailPage(this),
      shifting: () => renderShiftingPage(this),
      live_alerts: () => renderLiveAlertsPage(this),
      tiffin_pass: () => renderTiffinPassPage(this),
      saved_hub: () => renderSavedHubPage(this),
      ai_planner: () => renderAiPlannerPage(this),
      parcel_send: () => renderParcelPage(this),
      city_parking_traffic: () => renderCityParkingTrafficPage(this),
      city_govt_directory: () => renderCityGovtDirectoryPage(this),
      city_pet_care: () => renderCityPetCarePage(this),
      biz_corporate: () => renderBizCorporatePage(this),
      hub_notifications: () => renderHubNotificationsPage(this),
      hub_offline_pack: () => renderHubOfflinePackPage(this),
      hub_all_services: () => renderHubAllServicesPage(this),
      auth_otp_login: () => renderAuthOtpLoginPage(this),
      hub_wallet: () => renderHubWalletPage(this),
      hub_profile_refer: () => renderHubProfileReferPage(this),
      sos: () => this.renderSosScreen(),
      sos_dispute: () => renderSosDisputePage(this),
      sos_faqs: () => renderSosFaqsPage(this),
      visitor_guide: () => this.renderVisitorGuidePage()
    };

    const bodyHtml = (screenRenderers[this.screen] || screenRenderers.home)();

    const activeNav =
      ['my_bookings', 'booking_detail', 'ride_detail', 'city_order_detail', 'hub_wallet', 'hub_profile_refer', 'trv_pnr_lookup'].includes(this.screen) ? 'my_bookings'
        : ['travel', 'travel_detail', 'checkout', 'success', 'rentals', 'rental_detail', 'vikram', 'vikram_detail', 'shifting', 'parcel_send', 'live_alerts', 'svc_carpool_hub', 'svc_cab_hub', 'svc_bus_hub', 'svc_train_hub', 'svc_heli_hub', 'svc_hotel_hub', 'svc_bus_seatmap', 'svc_train_status', 'svc_heli_manifest', 'svc_hotel_compare', 'svc_flight_hub', 'trv_hourly_stays', 'trv_outstation_cabs', 'trv_holiday_packages', 'trv_isbt_guide', 'trv_station_airport', 'trv_deals_coupons', 'trv_refund_policy', 'trv_workation_pets', 'trv_train_guide', 'trv_group_fleet', 'trv_highway_tolls', 'trv_stay_checklist', 'trv_rewards_pass', 'trv_gst_expense'].includes(this.screen) ? 'travel'
          : ['sos', 'sos_dispute', 'sos_faqs', 'hub_offline_pack', 'visitor_guide'].includes(this.screen) ? 'sos'
            : 'home';

    const animGroupMap = {
      home: 'anim-home',
      medical: 'anim-medical',
      medical_detail: 'anim-medical',
      med_ambulance: 'anim-medical',
      med_doctors: 'anim-medical',
      med_diagnostics: 'anim-medical',
      med_pharmacy: 'anim-medical',
      med_blood: 'anim-medical',
      med_insurance: 'anim-medical',
      med_attendant: 'anim-medical',
      med_beds_cost: 'anim-medical',
      med_symptom_guide: 'anim-medical',
      med_physio_rehab: 'anim-medical',
      med_ayurveda: 'anim-medical',
      med_maternity_vax: 'anim-medical',
      med_specialty_clinics: 'anim-medical',
      med_senior_care: 'anim-medical',
      med_altitude_firstaid: 'anim-medical',
      med_locker: 'anim-medical',
      student: 'anim-student',
      student_detail: 'anim-student',
      stu_pg_finder: 'anim-student',
      stu_admissions: 'anim-student',
      stu_libraries: 'anim-student',
      stu_bazaar: 'anim-student',
      stu_scholarships: 'anim-student',
      stu_internships: 'anim-student',
      stu_fresher_guide: 'anim-student',
      stu_roommate_finder: 'anim-student',
      stu_campus_bus: 'anim-student',
      explore: 'anim-explore',
      exp_adventure: 'anim-explore',
      exp_camping: 'anim-explore',
      exp_permits: 'anim-explore',
      exp_chardham: 'anim-explore',
      exp_road_weather: 'anim-explore',
      exp_events_calendar: 'anim-explore',
      place_detail: 'anim-scenic-page',
      hub_detail: 'anim-scenic-page',
      itinerary_detail: 'anim-explore',
      property: 'anim-property',
      prop_emi_stamp: 'anim-property',
      prop_circle_rates: 'anim-property',
      prop_rent_agreement: 'anim-property',
      prop_yield_estimator: 'anim-property',
      prop_my_inquiries: 'anim-property',
      prop_localities: 'anim-property',
      prop_owner_dashboard: 'anim-property',
      partner_hub: 'anim-property',
      property_detail: 'anim-scenic-page',
      property_post: 'anim-property',
      travel: 'anim-travel',
      travel_detail: 'anim-scenic-page',
      trv_hourly_stays: 'anim-travel',
      trv_outstation_cabs: 'anim-travel',
      trv_holiday_packages: 'anim-travel',
      trv_isbt_guide: 'anim-travel',
      trv_station_airport: 'anim-travel',
      trv_deals_coupons: 'anim-travel',
      trv_refund_policy: 'anim-travel',
      trv_workation_pets: 'anim-travel',
      trv_train_guide: 'anim-travel',
      trv_group_fleet: 'anim-travel',
      trv_highway_tolls: 'anim-travel',
      trv_stay_checklist: 'anim-travel',
      trv_rewards_pass: 'anim-travel',
      trv_gst_expense: 'anim-travel',
      trv_pnr_lookup: 'anim-bookings',
      svc_carpool_hub: 'anim-travel',
      svc_cab_hub: 'anim-travel',
      svc_bus_hub: 'anim-travel',
      svc_train_hub: 'anim-travel',
      svc_heli_hub: 'anim-travel',
      svc_hotel_hub: 'anim-travel',
      svc_bus_seatmap: 'anim-travel',
      svc_train_status: 'anim-travel',
      svc_heli_manifest: 'anim-travel',
      svc_hotel_compare: 'anim-travel',
      svc_flight_hub: 'anim-travel',
      checkout: 'anim-checkout',
      success: 'anim-success',
      my_bookings: 'anim-bookings',
      booking_detail: 'anim-bookings',
      ride_detail: 'anim-bookings',
      city_order_detail: 'anim-bookings',
      rentals: 'anim-travel',
      rental_detail: 'anim-scenic-page',
      vikram: 'anim-travel',
      vikram_detail: 'anim-travel',
      food: 'anim-explore',
      food_detail: 'anim-scenic-page',
      shifting: 'anim-property',
      live_alerts: 'anim-travel',
      tiffin_pass: 'anim-student',
      saved_hub: 'anim-home',
      ai_planner: 'anim-explore',
      parcel_send: 'anim-travel',
      city_parking_traffic: 'anim-home',
      city_govt_directory: 'anim-home',
      city_pet_care: 'anim-home',
      biz_corporate: 'anim-travel',
      hub_notifications: 'anim-home',
      hub_offline_pack: 'anim-sos',
      hub_all_services: 'anim-home',
      auth_otp_login: 'anim-home',
      hub_wallet: 'anim-bookings',
      hub_profile_refer: 'anim-home',
      sos: 'anim-sos',
      sos_dispute: 'anim-sos',
      sos_faqs: 'anim-sos',
      visitor_guide: 'anim-explore'
    };

    const hasBootstrapped = (this.app.state.places?.length || 0) > 0;
    const animKey = `${this.screen}:${this.exploreTab}:${this.selectedPlaceId || ''}:${this.selectedHubId || ''}:${this.selectedItineraryId || ''}:${this.selectedHospitalId || ''}:${this.selectedCollegeId || ''}:${this.selectedPropertyId || ''}:${this.selectedTravelOpt?.id || ''}:${this.selectedBookingId || ''}:${this.selectedRideId || ''}:${this.selectedRentalId || ''}:${this.selectedVikramId || ''}:${this.selectedFoodId || ''}:${this.selectedCityOrderId || ''}`;
    const shouldAnimate = !hasBootstrapped || this._lastAnimKey !== animKey;
    if (hasBootstrapped) this._lastAnimKey = animKey;
    const animGroup = animGroupMap[this.screen] || 'anim-home';
    const isScenic = animGroup === 'anim-explore' || animGroup === 'anim-scenic-page';
    const animClass = `${shouldAnimate ? animGroup : ''} ${isScenic ? 'is-scenic' : ''}`.trim();
    this.syncBackgroundMotion(animGroup);

    this.container.innerHTML = `
      <div class="hub-shell">
        <div class="hub-topbar">
          <div class="hub-loc-tag">📍 Dehradun, Uttarakhand</div>
          <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
            <div class="theme-switch" role="group" aria-label="Hub Day and Night Mode">
              <button class="theme-seg ${document.documentElement.getAttribute('data-theme') === 'light' ? 'active' : ''}" data-hub-theme="light">☀️ Day</button>
              <button class="theme-seg ${document.documentElement.getAttribute('data-theme') !== 'light' ? 'active' : ''}" data-hub-theme="dark">🌙 Night</button>
            </div>
            <button class="chip-btn" data-go-screen="hub_notifications" title="Notifications" style="height:28px; padding:0 8px; font-size:11px; position:relative;">
              🔔 ${(() => { const u = (this.app.notifications || []).filter(n => !n.read).length; return u ? `<strong style="color:var(--emerald);">${u}</strong>` : ''; })()}
            </button>
            <button class="chip-btn" id="btnToggleHubLang" title="Switch EN / हिंदी" style="height:28px; padding:0 9px; font-size:11px; white-space:nowrap; flex-shrink:0;">
              🌐 <strong>${this.lang === 'en' ? 'EN/हिं' : 'हिं/EN'}</strong>
            </button>
          </div>
        </div>

        <div class="hub-content ${animClass}">${bodyHtml}</div>

        <nav class="hub-bottom-nav" aria-label="Bottom Navigation">
          <button class="hub-nav-btn ${activeNav === 'home' ? 'active' : ''}" data-hub-nav="home">
            <span>🏠</span><small>${this.t('Home', 'होम')}</small>
          </button>
          <button class="hub-nav-btn ${activeNav === 'my_bookings' ? 'active' : ''}" data-hub-nav="my_bookings">
            <span>🎫</span><small>${this.t('My Bookings', 'मेरी बुकिंग')}</small>
          </button>
          <button class="hub-nav-btn ${activeNav === 'travel' ? 'active' : ''}" data-hub-nav="travel">
            <span>🧭</span><small>${this.t('Travel Hub', 'ट्रैवल हब')}</small>
          </button>
          <button class="hub-nav-btn sos ${activeNav === 'sos' ? 'active' : ''}" data-hub-nav="sos">
            <span>🆘</span><small>${this.t('SOS / Help', 'एसओएस / मदद')}</small>
          </button>
        </nav>
      </div>
    `;

    this.bindEvents();
  }

  // ================= 1. HOME SCREEN (LAYER 1) =================
  renderHome() {
    const q = this.homeSearch.trim().toLowerCase();
    let searchResultsHtml = '';

    if (q) {
      const hospitals = (this.app.state.hospitals || [])
        .filter(h => `${h.name} ${h.area} ${(h.specialties || []).join(' ')}`.toLowerCase().includes(q))
        .slice(0, 4)
        .map(h => ({ kind: 'hospital', id: h.id, title: h.name, sub: `🏥 ${h.area} • ${h.distanceFromIsbt}` }));
      const colleges = (this.app.state.colleges || [])
        .filter(c => `${c.name} ${c.campus} ${c.popularCourses}`.toLowerCase().includes(q))
        .slice(0, 4)
        .map(c => ({ kind: 'college', id: c.id, title: c.name, sub: `🎓 ${c.campus} • ${c.distanceFromStation}` }));
      const places = (this.app.state.places || [])
        .filter(p => `${p.name} ${p.area} ${p.description}`.toLowerCase().includes(q))
        .slice(0, 4)
        .map(p => ({ kind: 'place', id: p.id, title: p.name, sub: `🏔️ ${p.area} • ${p.distanceFromDdnKm} km` }));
      const props = (this.app.state.properties || [])
        .filter(pr => `${pr.title} ${pr.area} ${pr.propertyType} ${pr.listingType}`.toLowerCase().includes(q))
        .slice(0, 4)
        .map(pr => ({ kind: 'property', id: pr.id, title: pr.title, sub: `🏢 ${pr.listingType.toUpperCase()} • ${pr.area} • ${pr.priceLabel}` }));
      const rentals = (this.app.state.cityHubCatalog?.rentals || [])
        .filter(r => `${r.name} ${r.category} ${r.hub}`.toLowerCase().includes(q))
        .slice(0, 3)
        .map(r => ({ kind: 'rental', id: r.id, title: r.name, sub: `🛵 ${r.category} • ₹${r.dailyPrice}/day • ${r.hub}` }));
      const foods = (this.app.state.cityHubCatalog?.foodAndBazaars || [])
        .filter(f => `${f.name} ${f.area} ${f.mustTry}`.toLowerCase().includes(q))
        .slice(0, 3)
        .map(f => ({ kind: 'food', id: f.id, title: f.name, sub: `🍛 ${f.area} • ${f.avgCost}` }));
      const serviceSearchItems = [
        { id: 'svc_cab_hub', title: 'Local cab booking', sub: 'Book a local ride across Dehradun', keywords: 'cab cabs taxi taxis ride airport pickup drop' },
        { id: 'svc_carpool_hub', title: 'Car share', sub: 'Find or offer a shared ride', keywords: 'car share carpool shared ride bla bla' },
        { id: 'svc_bus_hub', title: 'Bus & Vikram', sub: 'Explore bus and local transport services', keywords: 'bus vikram city bus transport' },
        { id: 'svc_train_hub', title: 'Train travel', sub: 'Explore train routes and travel services', keywords: 'train railway station rail' },
        { id: 'svc_heli_hub', title: 'Helicopter travel', sub: 'Explore helicopter and pilgrimage travel', keywords: 'helicopter heli chardham char dham' },
        { id: 'svc_hotel_hub', title: 'Hotels & stays', sub: 'Find hotels and places to stay', keywords: 'hotel hotels stay stays accommodation' },
        { id: 'rentals', title: 'Scooty & vehicle rentals', sub: 'Browse local two-wheeler rentals', keywords: 'scooty scooter rental rentals bike two wheeler' }
      ].filter(item => `${item.title} ${item.keywords}`.toLowerCase().includes(q))
        .map(item => ({ kind: 'screen', ...item }));

      const combined = [...hospitals, ...colleges, ...places, ...props, ...rentals, ...foods, ...serviceSearchItems];
      searchResultsHtml = `
        <div class="card home-search-results" style="margin-bottom:10px;">
          <div class="card-title"><span>🔍 Search Results (${combined.length})</span></div>
          ${combined.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">${this.t('No matches found. Try a place, cab, hotel, college or rental.', 'कोई परिणाम नहीं मिला। जगह, कैब, होटल, कॉलेज या रेंटल खोजें।')}</div>` : combined.slice(0, 8).map(item => `
            <button type="button" class="ac-item" data-search-pick="${escapeHtml(item.kind)}|${escapeHtml(item.id)}" style="padding:8px 4px;">
              <div>
                <strong>${escapeHtml(item.title)}</strong>
                <small>${escapeHtml(item.sub)}</small>
              </div>
              <span style="color:var(--emerald); font-weight:700; font-size:12px;">Open →</span>
            </button>
          `).join('')}
        </div>
      `;
    }

    return `
      <div class="section-heading">${this.t('Welcome to Dehradun', 'देहरादून में आपका स्वागत है')}</div>
      <div class="section-sub">${this.t('What brings you to the city? Choose a service to get started.', 'शहर में आपका स्वागत है। शुरू करने के लिए सेवा चुनें।')}</div>

      <div class="hub-search-wrap" style="display:flex; align-items:center; gap:6px;">
        <div style="position:relative; flex:1;">
          <span class="hub-search-ico">🔍</span>
          <input class="input hub-search-input" id="hubHomeSearch" aria-label="${this.t('Search city services', 'शहर की सेवाएँ खोजें')}" placeholder="${this.t('Search hospitals, colleges, places, cabs, buses or rentals...', 'अस्पताल, कॉलेज, जगह, कैब, बस या रेंटल खोजें...')}" value="${escapeHtml(this.homeSearch)}" />
        </div>
        <button class="btn btn-outline btn-sm" id="btnHomeVoiceSearch" title="Voice Search" aria-label="Voice Search">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="19" x2="12" y2="22"/>
          </svg>
        </button>
      </div>

      ${searchResultsHtml}

      <div class="home-primary-actions">
        <button class="home-book-cab" id="btnQuickBookCab" type="button">🚕 ${this.t('Book a cab', 'कैब बुक करें')}</button>
        <span>${this.t('Local rides across Dehradun', 'देहरादून में स्थानीय राइड')}</span>
      </div>

      <div class="service-shortcut-strip" aria-label="Quick services">
        <button class="service-shortcut-btn" data-home-svc="carpool"><span>🚘</span><small>Car Share</small></button>
        <button class="service-shortcut-btn" data-home-svc="cab"><span>🚕</span><small>Cab</small></button>
        <button class="service-shortcut-btn" data-home-svc="bus"><span>🚌</span><small>Bus</small></button>
        <button class="service-shortcut-btn" data-home-svc="train"><span>🚆</span><small>Train</small></button>
        <button class="service-shortcut-btn" data-home-svc="helicopter"><span>🚁</span><small>Heli</small></button>
        <button class="service-shortcut-btn" data-home-svc="hotel"><span>🏨</span><small>Hotels</small></button>
      </div>

      <div class="purpose-grid">
        <button type="button" class="purpose-card medical" data-go-screen="medical">
          <div class="purpose-ico">🏥</div>
          <div class="purpose-title">${this.t('Medical & Patient Care', 'मेडिकल एवं पेशेंट केयर')}</div>
          <div class="purpose-sub">${this.t('Find hospitals, nearby stays and ambulance support', 'अस्पताल, नज़दीकी स्टे और एम्बुलेंस सहायता खोजें')}</div>
          <div class="purpose-cta">${this.t('Explore medical care →', 'मेडिकल सेवाएँ देखें →')}</div>
        </button>

        <button type="button" class="purpose-card student" data-go-screen="student">
          <div class="purpose-ico">🎓</div>
          <div class="purpose-title">${this.t('Study & Admissions', 'पढ़ाई और प्रवेश')}</div>
          <div class="purpose-sub">${this.t('Explore colleges, hostels and campus rides', 'कॉलेज, हॉस्टल और कैंपस राइड देखें')}</div>
          <div class="purpose-cta">${this.t('Explore colleges →', 'कॉलेज देखें →')}</div>
        </button>

        <button type="button" class="purpose-card explore" data-go-screen="explore">
          <div class="purpose-ico">🏔️</div>
          <div class="purpose-title">${this.t('Explore Dehradun & beyond', 'देहरादून और आसपास घूमें')}</div>
          <div class="purpose-sub">${this.t('Mussoorie, Rishikesh, Haridwar and Char Dham', 'मसूरी, ऋषिकेश, हरिद्वार और चार धाम')}</div>
          <div class="purpose-cta">${this.t('Explore destinations →', 'जगहें देखें →')}</div>
        </button>

        <button type="button" class="purpose-card travel" data-go-screen="travel">
          <div class="purpose-ico">🧳</div>
          <div class="purpose-title">${this.t('Travel & stays', 'यात्रा और ठहरने की जगह')}</div>
          <div class="purpose-sub">${this.t('Car share, cab, bus, train, helicopter and hotels', 'कार शेयर, कैब, बस, ट्रेन, हेलीकॉप्टर और होटल')}</div>
          <div class="purpose-cta">${this.t('Plan your trip →', 'यात्रा की योजना बनाएँ →')}</div>
        </button>
      </div>

      <button type="button" class="purpose-card property property-banner" data-go-screen="property">
        <div class="purpose-ico">🏢</div>
        <div style="flex:1; min-width:0;">
          <div class="purpose-title">${this.t('Property for rent or sale', 'किराए या बिक्री की प्रॉपर्टी')}</div>
          <div class="purpose-sub" style="margin:2px 0 0;">${this.t('Flats, villas, plots and shops in Dehradun', 'देहरादून में फ्लैट, विला, प्लॉट और दुकानें')}</div>
        </div>
        <span class="purpose-arrow-pill">${this.t('Explore →', 'देखें →')}</span>
      </button>

      <div class="card" style="padding:9px 10px; margin-bottom:10px;">
        <div class="card-title"><span>✨ ${this.t('Dehradun city services', 'देहरादून की सिटी सेवाएँ')}</span><div class="inline-row" style="gap:4px;"><button class="btn btn-outline btn-sm" data-go-screen="hub_all_services" style="padding:2px 7px; font-size:10.5px;">📂 All A–Z</button><button class="btn btn-outline btn-sm" data-go-screen="ai_planner" style="padding:2px 7px; font-size:10.5px;">🤖 AI Plan</button></div></div>
        <details class="home-tools-disclosure"><summary>${this.t('More local services', 'अन्य स्थानीय सेवाएँ')}</summary><div class="city-tools-grid">
          <button class="city-tool-btn" data-go-screen="rentals"><span>🛵</span><small>${this.t('Scooty Rent', 'स्कूटी रेंट')}</small></button>
          <button class="city-tool-btn" data-go-screen="vikram"><span>🛺</span><small>${this.t('Vikram Bus', 'विक्रम / बस')}</small></button>
          <button class="city-tool-btn" data-go-screen="food"><span>🍛</span><small>${this.t('Food & Bazaar', 'फूड व बाज़ार')}</small></button>
          <button class="city-tool-btn" data-go-screen="shifting"><span>📦</span><small>${this.t('Shifting', 'शिफ्टिंग')}</small></button>
          <button class="city-tool-btn" data-go-screen="live_alerts"><span>✈️</span><small>${this.t('Airport & Live', 'एयरपोर्ट लाइव')}</small></button>
          <button class="city-tool-btn" data-go-screen="tiffin_pass"><span>🍱</span><small>${this.t('Tiffin & Pass', 'टिफिन व पास')}</small></button>
          <button class="city-tool-btn" data-go-screen="saved_hub"><span>❤️</span><small>${this.t('Saved & Alerts', 'सेव्ड ट्रिप')}</small></button>
          <button class="city-tool-btn" data-go-screen="parcel_send"><span>📦</span><small>${this.t('Express Parcel', 'पार्सल भेजें')}</small></button>
          <button class="city-tool-btn" data-go-screen="city_parking_traffic"><span>🅿️</span><small>${this.t('Parking & Mall', 'पार्किंग नियम')}</small></button>
          <button class="city-tool-btn" data-go-screen="city_govt_directory"><span>🏛️</span><small>${this.t('Govt & RTO', 'सरकारी ऑफिस')}</small></button>
          <button class="city-tool-btn" data-go-screen="city_pet_care"><span>🐾</span><small>${this.t('Pet Care & Vet', 'पेट व डॉक्टर')}</small></button>
          <button class="city-tool-btn" data-go-screen="biz_corporate"><span>🏢</span><small>${this.t('Corporate Pass', 'कॉर्पोरेट पास')}</small></button>
          <button class="city-tool-btn" data-go-screen="partner_hub"><span>🤝</span><small>${this.t('Partner Hub', 'पार्टनर बनें')}</small></button>
          <button class="city-tool-btn" data-go-screen="hub_wallet"><span>💳</span><small>${this.t('Wallet', 'वॉलेट')}</small></button>
          <button class="city-tool-btn" data-go-screen="hub_profile_refer"><span>🎁</span><small>${this.t('Refer & Earn', 'रेफ़र करें')}</small></button>
        </div></details>
      </div>
    `;
  }

  // ================= 2. MEDICAL SCREEN (LAYER 2 & 3) =================
  renderMedical() {
    const filters = ['All', 'Multi-Specialty', 'Heart', 'Ortho', 'Eye', '24x7 Emergency'];
    const hospitals = (this.app.state.hospitals || []).filter(h =>
      this.medFilter === 'All' || h.specialties.includes(this.medFilter)
    );

    return `
      <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:6px;">← Home</button>
      <div class="section-heading">${this.t('Medical & Patient Care', 'मेडिकल एवं पेशेंट केयर')}</div>
      <div class="section-sub">${this.t('Ilaj se lekar stay aur transport tak, sab ek jagah.', 'इलाज से लेकर स्टे और ट्रांसपोर्ट तक, सब एक जगह।')}</div>

      <div class="emergency-strip">
        <div>
          <strong>Urgent Ambulance chahiye?</strong>
          <div style="font-size:10px; opacity:0.9;">24x7 Uttarakhand 108 &amp; Emergency Cab</div>
        </div>
        <button class="btn btn-sm" id="btnBookAmbulance" style="background:#fff; color:#b91c1c;">Call 108 / Book Now</button>
      </div>

      ${renderMedicalServicesStrip(this)}

      <div style="font-size:12px; font-weight:800; margin-bottom:4px;">Hospitals in Dehradun (${hospitals.length})</div>
      <div class="tag-cloud" style="margin-top:0; margin-bottom:8px;">
        ${filters.map(f => `<button class="tag-chip ${this.medFilter === f ? 'selected' : ''}" data-med-filter="${f}">${f}</button>`).join('')}
      </div>

      ${hospitals.map(h => `
        <div class="card place-click-card prem-card" data-med-detail="${h.id}">
          <div class="prem-img-wrap" style="height:82px;">
            <img src="/assets/hub/hosp_care.svg" alt="${escapeHtml(h.name)}" loading="lazy" />
            <div class="prem-img-grad"></div>
            <span class="prem-top-left">${h.rating} ★ • ${escapeHtml(h.beds)}</span>
            <div class="prem-bottom-row">
              <div>
                <div class="prem-title">🏥 ${escapeHtml(h.name)}</div>
                <div style="font-size:10px; opacity:0.88;">${escapeHtml(h.area)}</div>
              </div>
              <span class="prem-dist-pill">${escapeHtml(h.distanceFromIsbt)}</span>
            </div>
          </div>
          <div class="prem-card-body">
            <div class="cp-pref-pills" style="margin:0 0 7px;">
              ${h.specialties.map(s => `<span class="cp-pref highlight">${escapeHtml(s)}</span>`).join('')}
            </div>
            <div class="inline-row">
              <button class="btn btn-primary btn-sm" data-med-detail-btn="${h.id}" style="flex:1.2;">Details Dekhein →</button>
              <button class="btn btn-outline btn-sm" data-call-num="${escapeHtml(h.phone)}|${escapeHtml(h.name)}" style="flex:1;">Call Karein</button>
            </div>
          </div>
        </div>
      `).join('')}
    `;
  }

  renderMedicalDetail() {
    const all = this.app.state.hospitals || [];
    const idx = all.findIndex(x => x.id === this.selectedHospitalId);
    const h = idx >= 0 ? all[idx] : null;
    if (!h) return this.renderMedical();
    const prevH = idx > 0 ? all[idx - 1] : null;
    const nextH = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="medical">← All Hospitals</button>
        <span class="veh-badge" style="background:var(--coral-soft); color:var(--coral);">${h.rating} ★ Hospital</span>
      </div>

      <div class="card prem-card" style="border-color: rgba(16,185,129,0.35);">
        <div class="prem-img-wrap" style="height:130px;">
          <img src="/assets/hub/hosp_care.svg" alt="${escapeHtml(h.name)}" />
          <div class="prem-img-grad"></div>
          <span class="prem-top-left">${escapeHtml(h.beds)}</span>
          <div class="prem-bottom-row">
            <div>
              <div style="font-weight:900; font-size:15.5px;">🏥 ${escapeHtml(h.name)}</div>
              <div style="font-size:11px; opacity:0.9;">📍 ${escapeHtml(h.area)}</div>
            </div>
            <span class="prem-dist-pill">${escapeHtml(h.distanceFromIsbt)}</span>
          </div>
        </div>
      </div>

      <div class="sub-tabs" style="grid-template-columns: 1fr 1fr;">
        <button class="sub-tab-btn ${this.medDetailTab === 'overview' ? 'active' : ''}" data-med-tab="overview">Overview &amp; Timings</button>
        <button class="sub-tab-btn ${this.medDetailTab === 'opd' ? 'active' : ''}" data-med-tab="opd">OPD &amp; Specialties</button>
      </div>

      ${this.medDetailTab === 'overview' ? `
        <div class="card" style="font-size:12px; line-height:1.5;">
          <div><strong>🕒 Timings:</strong> ${escapeHtml(h.timings)}</div>
          <div style="margin-top:4px;"><strong>🛏️ Capacity:</strong> ${escapeHtml(h.beds)}</div>
          <div style="margin-top:4px;"><strong>📞 Helpline:</strong> ${escapeHtml(h.phone)}</div>
        </div>
      ` : `
        <div class="card" style="font-size:12px; line-height:1.5;">
          <div><strong>🩺 Key Departments:</strong> ${escapeHtml(h.opdDetails)}</div>
          <div class="cp-pref-pills" style="margin-top:6px;">
            ${h.specialties.map(s => `<span class="cp-pref highlight">${escapeHtml(s)}</span>`).join('')}
          </div>
        </div>
      `}

      <div class="card">
        <div class="card-title"><span>🏨 Hospital ke paas Hotel / Guest House (${(h.nearbyStays || []).length})</span></div>
        ${(h.nearbyStays || []).map(st => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:6px 0; border-bottom:1px dashed var(--border); font-size:11.5px;">
            <div>
              <strong>${escapeHtml(st.name)}</strong>
              <div style="color:var(--text-muted); font-size:10.5px;">${escapeHtml(st.type)} • ${escapeHtml(st.dist)} • ★ ${st.rating}</div>
            </div>
            <button class="btn btn-primary btn-sm" data-book-hstay="${escapeHtml(st.id)}|${escapeHtml(st.name)}|${st.price}">₹${st.price}/nt</button>
          </div>
        `).join('')}
      </div>

      <div class="card" style="border-color: var(--emerald);">
        <div class="card-title"><span>Yahan ke liye turant book karein:</span></div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <button class="btn btn-emerald btn-block" id="btnHospCab">Hospital jaane ke liye Cab / Car Share book karein</button>
          <div class="inline-row">
            <button class="btn btn-outline btn-sm" data-call-num="${escapeHtml(h.phone)}|${escapeHtml(h.name)}" style="flex:1;">📞 Call Hospital</button>
            <button class="btn btn-outline btn-sm" id="btnHospMaps" style="flex:1;">🗺️ Google Maps Rasta</button>
          </div>
        </div>
      </div>

      ${renderMedicalExtraBlock(this)}

      <div class="inline-row">
        <button class="btn btn-outline btn-sm" ${prevH ? `data-med-detail="${prevH.id}"` : 'disabled'} style="flex:1;">← ${prevH ? escapeHtml(prevH.name.slice(0, 16)) : 'Start'}</button>
        <button class="btn btn-outline btn-sm" ${nextH ? `data-med-detail="${nextH.id}"` : 'disabled'} style="flex:1;">${nextH ? escapeHtml(nextH.name.slice(0, 16)) : 'End'} →</button>
      </div>
    `;
  }

  // ================= 3. STUDENT / ADMISSION SCREEN (LAYER 2 & 3) =================
  renderStudent() {
    const filters = ['All', 'Engineering', 'Medical', 'Management', 'Law', 'Design'];
    const colleges = (this.app.state.colleges || []).filter(c =>
      this.colFilter === 'All' || c.streams.includes(this.colFilter)
    );

    return `
      <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:6px;">← Home</button>
      <div class="section-heading">${this.t('Student & Admission Hub', 'स्टूडेंट एवं एडमिशन हब')}</div>
      <div class="section-sub">${this.t('Dehradun ke best colleges, PG aur daily travel.', 'देहरादून के बेस्ट कॉलेज, पीजी और डेली ट्रैवल।')}</div>

      ${renderStudentServicesStrip(this)}

      <div style="font-size:12px; font-weight:800; margin-bottom:4px;">Colleges &amp; universities in Dehradun (${colleges.length})</div>
      <div class="tag-cloud" style="margin-top:0; margin-bottom:8px;">
        ${filters.map(f => `<button class="tag-chip ${this.colFilter === f ? 'selected' : ''}" data-col-filter="${f}">${f}</button>`).join('')}
      </div>

      ${colleges.map(c => `
        <div class="card place-click-card prem-card" data-col-detail="${c.id}">
          <div class="prem-img-wrap" style="height:82px;">
            <img src="/assets/hub/campus_uni.svg" alt="${escapeHtml(c.name)}" loading="lazy" />
            <div class="prem-img-grad"></div>
            <span class="prem-top-left">${escapeHtml(c.streams.slice(0, 2).join(' • '))}</span>
            <div class="prem-bottom-row">
              <div>
                <div class="prem-title">🎓 ${escapeHtml(c.name)}</div>
                <div style="font-size:10px; opacity:0.88;">${escapeHtml(c.campus)}</div>
              </div>
              <span class="prem-dist-pill">${escapeHtml(c.distanceFromStation)}</span>
            </div>
          </div>
          <div class="prem-card-body">
            <div class="cp-pref-pills" style="margin:0 0 7px;">
              ${c.streams.map(s => `<span class="cp-pref highlight">${escapeHtml(s)}</span>`).join('')}
            </div>
            <div class="inline-row">
              <button class="btn btn-primary btn-sm" data-col-detail-btn="${c.id}" style="flex:1.2;">Campus Info →</button>
              <button class="btn btn-outline btn-sm" data-col-loc="${c.id}" style="flex:1;">Location</button>
            </div>
          </div>
        </div>
      `).join('')}
    `;
  }

  renderStudentDetail() {
    const all = this.app.state.colleges || [];
    const idx = all.findIndex(x => x.id === this.selectedCollegeId);
    const c = idx >= 0 ? all[idx] : null;
    if (!c) return this.renderStudent();
    const prevC = idx > 0 ? all[idx - 1] : null;
    const nextC = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="student">← All Colleges</button>
        <span class="veh-badge" style="background:rgba(56,189,248,0.16); color:var(--sky);">Campus Hub</span>
      </div>

      <div class="card prem-card" style="border-color: rgba(56,189,248,0.35);">
        <div class="prem-img-wrap" style="height:130px;">
          <img src="/assets/hub/campus_uni.svg" alt="${escapeHtml(c.name)}" />
          <div class="prem-img-grad"></div>
          <span class="prem-top-left">${escapeHtml(c.streams.join(' • '))}</span>
          <div class="prem-bottom-row">
            <div>
              <div style="font-weight:900; font-size:15.5px;">🎓 ${escapeHtml(c.name)}</div>
              <div style="font-size:11px; opacity:0.9;">📍 ${escapeHtml(c.campus)}</div>
            </div>
            <span class="prem-dist-pill">${escapeHtml(c.distanceFromStation)}</span>
          </div>
        </div>
      </div>

      <div class="card" style="font-size:12px; display:flex; flex-direction:column; gap:7px;">
        <div><strong>Popular Courses</strong><div style="color:var(--text-muted); margin-top:2px;">${escapeHtml(c.popularCourses)}</div></div>
        <div><strong>Campus Visit Timings</strong><div style="color:var(--sky); margin-top:2px;">${escapeHtml(c.visitTimings)}</div></div>
        <div><strong>Admission Helpdesk</strong><div style="color:var(--emerald); font-weight:700; margin-top:2px;">${escapeHtml(c.admissionHelpdesk)}</div></div>
      </div>

      <div class="card">
        <div class="card-title"><span>🏠 College ke paas PG / Hostel / Hotel (${(c.nearbyPGs || []).length})</span></div>
        ${(c.nearbyPGs || []).map(pg => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:6px 0; border-bottom:1px dashed var(--border); font-size:11.5px;">
            <div>
              <strong>${escapeHtml(pg.name)}</strong>
              <div style="color:var(--text-muted); font-size:10.5px;">${escapeHtml(pg.type)} • ★ ${pg.rating}</div>
            </div>
            <button class="btn btn-primary btn-sm" data-book-pg="${escapeHtml(pg.id)}|${escapeHtml(pg.name)}|${pg.price}">₹${pg.price}${escapeHtml(pg.unit)}</button>
          </div>
        `).join('')}
      </div>

      <div class="card" style="border-color: var(--sky);">
        <div class="card-title"><span>Campus visit plan karein:</span></div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <button class="btn btn-emerald btn-block" id="btnColRide">Shared Cab ya Scooty Rent book karein</button>
          <a class="btn btn-outline btn-block" href="${escapeHtml(c.website)}" target="_blank" rel="noopener" style="text-decoration:none;">Official Website par jaayein ↗</a>
        </div>
      </div>

      <div class="inline-row">
        <button class="btn btn-outline btn-sm" ${prevC ? `data-col-detail="${prevC.id}"` : 'disabled'} style="flex:1;">← ${prevC ? escapeHtml(prevC.name.slice(0, 16)) : 'Start'}</button>
        <button class="btn btn-outline btn-sm" ${nextC ? `data-col-detail="${nextC.id}"` : 'disabled'} style="flex:1;">${nextC ? escapeHtml(nextC.name.slice(0, 16)) : 'End'} →</button>
      </div>
    `;
  }

  // ================= 4. EXPLORE HELPERS & PAGES =================
  toggleSavePlace(id) {
    if (this.savedPlaces.has(id)) {
      this.savedPlaces.delete(id);
      this.app.toast('Removed from Saved Trips');
    } else {
      this.savedPlaces.add(id);
      this.app.toast('❤️ Saved to Trip Plan!');
    }
    try { localStorage.setItem('dj_saved_places', JSON.stringify(Array.from(this.savedPlaces))); } catch {}
    this.render();
  }

  getClosedWarning(place) {
    if (!place?.closedDay) return null;
    const isMon = new Date().getDay() === 1;
    const isSun = new Date().getDay() === 0;
    if (isMon && place.closedDay.toLowerCase().includes('monday')) return `🚫 Closed Today (${place.closedDay})`;
    if (isSun && place.closedDay.toLowerCase().includes('sunday')) return `⚠️ ${place.closedDay}`;
    return null;
  }

  getGangaAartiAdvisory(idOrName) {
    const label = String(idOrName || '').toLowerCase();
    if (!label.includes('haridwar') && !label.includes('rishikesh') && !label.includes('har ki pauri')) return null;
    const now = new Date();
    const minsNow = now.getHours() * 60 + now.getMinutes();
    const target = 17 * 60 + 30;
    if (minsNow < target && minsNow >= 360) {
      const diff = target - minsNow;
      const h = Math.floor(diff / 60), m = diff % 60;
      return `🪔 Ganga Aarti Today 5:30 PM (${h > 0 ? `${h}h ` : ''}${m}m left — reach 45m early)`;
    }
    return '🪔 Evening Ganga Maha Aarti: Daily 5:30 PM – 6:45 PM';
  }

  getFilteredExplorePlaces() {
    const all = this.app.state.places || [];
    const q = this.exploreSearch.trim().toLowerCase();
    let list = all.filter(p => {
      if (q) {
        const hay = `${p.name} ${p.area} ${p.description} ${p.foodNearby || ''} ${p.vikramRoute || ''} ${(p.highlights || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (this.exploreMood === 'all') return true;
      if (this.exploreMood === 'saved') return this.savedPlaces.has(p.id);
      if (this.exploreMood === 'free') return String(p.entryFee || '').toLowerCase().includes('free');
      if (this.exploreMood === 'quick') return (p.distanceFromDdnKm || 0) <= 10;
      if (this.exploreMood === 'shopping') return (p.moods || []).includes('shopping') || (p.moods || []).includes('food');
      return (p.moods || []).includes(this.exploreMood);
    });
    if (this.exploreMood === 'all' && !q && !this.showAllCityPlaces) {
      list = list.slice(0, 10);
    }
    return list;
  }

  renderExplore() {
    const allPlaces = this.app.state.places || [];
    const displayPlaces = this.getFilteredExplorePlaces();
    const hubs = this.app.state.connectedHubs || [];
    const itineraries = this.app.state.itineraries || [];
    const savedCount = this.savedPlaces.size;

    const moods = [
      { id: 'all', label: '✨ All' },
      { id: 'waterfalls', label: '🌧️ Waterfalls' },
      { id: 'spiritual', label: '🛕 Spiritual' },
      { id: 'hills', label: '🏔️ Hills' },
      { id: 'shopping', label: '🛍️ Food & Shop' },
      { id: 'free', label: '🆓 Free Entry' },
      { id: 'quick', label: '⏱️ <= 30 min' },
      { id: 'saved', label: `♥ Saved (${savedCount})` }
    ];

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>
        <button class="chip-btn" id="btnViewSavedFilter" style="padding:3px 9px; font-size:11px; border-color:${savedCount ? '#ef4444' : 'var(--border)'};">♥ Saved (${savedCount})</button>
      </div>
      <div class="section-heading">${this.t('Dehradun & Uttarakhand Ghumein', 'देहरादून और उत्तराखंड घूमें')}</div>

      <div class="explore-weather-bar">
        <span>🌤️ <strong>Doon: 21°C</strong> • 🏔️ Mussoorie: 14°C</span>
        <span style="color:var(--emerald); font-weight:700;">🛣️ Rajpur Rd Smooth</span>
      </div>

      ${renderExploreToolsStrip(this)}

      <div class="sub-tabs" style="grid-template-columns: 1fr 1fr; margin-top:4px;">
        <button class="sub-tab-btn ${this.exploreTab === 'city' ? 'active' : ''}" data-exp-tab="city">Dehradun City</button>
        <button class="sub-tab-btn ${this.exploreTab === 'hubs' ? 'active' : ''}" data-exp-tab="hubs">Connected Hubs</button>
      </div>

      ${this.exploreTab === 'city' ? `
        <div style="margin-bottom:6px;">
          <input class="input" id="expHubSearch" placeholder="Search place, waterfall, temple, momos, vikram..." value="${escapeHtml(this.exploreSearch)}" />
        </div>

        <div class="mood-strip" role="tablist" aria-label="Travel Mood Filters">
          ${moods.map(m => `
            <button class="mood-pill ${this.exploreMood === m.id ? 'active' : ''}" data-exp-mood="${m.id}">${m.label}</button>
          `).join('')}
        </div>

        ${itineraries.length && !this.exploreSearch && this.exploreMood === 'all' ? `
          <div style="font-size:11.5px; font-weight:800; color:var(--text-muted); margin-bottom:4px;">⚡ 1-Click Tour Plans ("Mere Paas Kitna Time Hai?")</div>
          <div class="iti-grid">
            ${itineraries.map(it => `
              <div class="iti-card" data-open-iti="${it.id}">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; margin-bottom:3px;">
                  <span style="font-size:10px; font-weight:800; color:var(--sky);">${escapeHtml(it.badge)}</span>
                  <span style="font-size:10px; color:var(--text-dim);">${escapeHtml(it.duration)}</span>
                </div>
                <div style="font-weight:800; font-size:12px; line-height:1.25;">${escapeHtml(it.title)}</div>
                <div style="font-size:10px; color:var(--text-muted); margin:3px 0 5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(it.stops.join(' → '))}</div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong style="font-size:11.5px; color:var(--emerald);">Cab ₹${it.cabPackageFare}</strong>
                  <span style="font-size:10px; font-weight:800; color:var(--text);">Open Page →</span>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
          <strong style="font-size:12px;">${this.exploreMood === 'all' && !this.exploreSearch ? (this.showAllCityPlaces ? `All Places (${displayPlaces.length})` : 'Featured places to visit') : `Matching Places (${displayPlaces.length})`}</strong>
          <div style="display:flex; gap:4px;">
            ${this.exploreMood === 'all' && !this.exploreSearch ? `<button class="chip-btn" id="btnToggleAllPlaces" style="padding:3px 8px; font-size:10.5px;">${this.showAllCityPlaces ? 'Show featured' : `Show All (${allPlaces.length})`}</button>` : ''}
            <button class="chip-btn" id="btnExpFullDirectory" style="padding:3px 8px; font-size:10.5px;">Map Guide →</button>
          </div>
        </div>

        ${displayPlaces.length === 0 ? `
          <div class="card" style="text-align:center; padding:18px 10px; font-size:12px; color:var(--text-muted);">
            Koi jagah match nahi hui. Filter clear karein ya "All" chunein.
          </div>
        ` : displayPlaces.map(p => {
          const isSaved = this.savedPlaces.has(p.id);
          const closedWarn = this.getClosedWarning(p);
          return `
            <div class="card place-click-card prem-card" data-open-place="${p.id}">
              <div class="prem-img-wrap">
                <img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" loading="lazy" />
                <div class="prem-img-grad"></div>
                <span class="prem-top-left">${escapeHtml(p.badge)}</span>
                <button class="prem-heart-btn ${isSaved ? 'saved' : ''}" data-save-place="${p.id}" title="Save to Trip Plan">${isSaved ? '♥' : '♡'}</button>
                <div class="prem-bottom-row">
                  <div>
                    <div class="prem-title">${escapeHtml(p.name)}</div>
                    <div style="font-size:10px; opacity:0.88;">📍 ${escapeHtml(p.area)}</div>
                  </div>
                  <span class="prem-dist-pill">${p.distanceFromDdnKm} km • ${escapeHtml(p.travelTimeLabel)}</span>
                </div>
              </div>
              <div class="prem-card-body">
                <div style="display:flex; flex-wrap:wrap; gap:4px; align-items:center; margin-bottom:5px; font-size:10.5px;">
                  <span style="color:var(--sky); font-weight:700;">${escapeHtml(p.weatherTag || '')}</span>
                  ${closedWarn ? `<span style="color:#f87171; font-weight:800;">• ${escapeHtml(closedWarn)}</span>` : `<span style="color:var(--text-muted);">• ${escapeHtml(p.bestTime || p.timings)}</span>`}
                  <span style="color:var(--emerald); font-weight:700;">• ${escapeHtml(p.entryFee || 'Free')}</span>
                </div>
                <div class="inline-row">
                  <button class="btn btn-outline btn-sm" data-exp-guide="${p.id}" style="flex:1;">Guide Padhein →</button>
                  <button class="btn btn-primary btn-sm" data-exp-cab="${p.id}" style="flex:1;">Cab Book Karein</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      ` : `
        <div style="font-size:12px; font-weight:800; margin-bottom:6px;">Connected Hubs (Dehradun se Aage — Click for Full Page)</div>
        <div class="purpose-grid">
          ${hubs.map(hb => `
            <div class="purpose-card explore place-click-card prem-card" data-open-hub="${hb.id}">
              <div class="prem-img-wrap" style="height:82px;">
                <img src="${escapeHtml(hb.imageUrl)}" alt="${escapeHtml(hb.name)}" loading="lazy" />
                <div class="prem-img-grad"></div>
                <span class="prem-top-left" style="font-size:9px; padding:1px 6px;">${escapeHtml(hb.weatherTag || 'Uttarakhand')}</span>
              </div>
              <div style="padding:7px 8px;">
                <div class="purpose-title">🏔️ ${escapeHtml(hb.name)}</div>
                <div class="purpose-sub" style="margin:2px 0 5px;">${escapeHtml(hb.subtitle)}</div>
                <div class="purpose-cta" style="margin-bottom:4px;">Full Hub Page →</div>
                <button class="btn btn-primary btn-sm btn-block" data-plan-hub="${hb.id}">${escapeHtml(hb.btnLabel)}</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="emergency-strip" style="background: var(--surface-2); border-color: var(--amber); color: var(--text);">
          <div>
            <strong>Kedarnath / Char Dham ke liye Helicopter chahiye?</strong>
            <div style="font-size:10.5px; color:var(--text-muted);">Sahastradhara Heliport Direct Departures</div>
          </div>
          <button class="btn btn-primary btn-sm" id="btnCheckHeli">Check Heli →</button>
        </div>
      `}
    `;
  }

  renderItineraryDetail() {
    const it = (this.app.state.itineraries || []).find(x => x.id === this.selectedItineraryId);
    if (!it) return this.renderExplore();

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="explore">← Back to Explore</button>
        <span class="veh-badge" style="background:var(--emerald-soft); color:var(--emerald);">${escapeHtml(it.duration)}</span>
      </div>

      <div class="card">
        <div style="font-size:11px; font-weight:800; color:var(--sky); margin-bottom:3px;">${escapeHtml(it.badge)}</div>
        <div style="font-weight:900; font-size:16px;">${escapeHtml(it.title)}</div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-top:3px;">🛣️ ${escapeHtml(it.corridor)}</div>
        <p style="font-size:12px; margin-top:7px;">${escapeHtml(it.highlights)}</p>
      </div>

      <div class="card">
        <div class="card-title"><span>📍 Tour Route Timeline (${it.stops.length} Stops)</span></div>
        <div class="cp-timeline">
          ${it.stops.map((s, i) => `<div class="cp-stop-row"><strong>Stop ${i + 1}: ${escapeHtml(s)}</strong></div>`).join('')}
        </div>
      </div>

      <div class="card" style="border-color: var(--emerald);">
        <div class="card-title"><span>💰 Tour Package Options</span></div>
        <div class="kv-row"><span>Private Sightseeing Cab</span><strong style="color:var(--emerald);">₹${it.cabPackageFare}</strong></div>
        <div class="kv-row muted"><span>Budget Transit Option</span><span>${escapeHtml(it.budgetTransitFare)}</span></div>
        <button class="btn btn-primary btn-block" id="btnBookItiCab" style="margin-top:8px;">🚕 Book Full Tour Cab (~₹${it.cabPackageFare})</button>
      </div>
    `;
  }

  renderPlaceDetail() {
    const places = this.app.state.places || [];
    const idx = places.findIndex(x => x.id === this.selectedPlaceId);
    const p = idx >= 0 ? places[idx] : null;
    if (!p) return this.renderExplore();

    const prevPlace = idx > 0 ? places[idx - 1] : null;
    const nextPlace = idx >= 0 && idx < places.length - 1 ? places[idx + 1] : null;
    const catMeta = (this.app.state.placeCategories || []).find(c => c.id === p.category);
    const isSaved = this.savedPlaces.has(p.id);
    const closedWarn = this.getClosedWarning(p);
    const aartiAdv = this.getGangaAartiAdvisory(`${p.id} ${p.name}`);
    const nearbyList = (p.nearbyIds || []).map(nid => places.find(x => x.id === nid)).filter(Boolean);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="explore">← Back to Places</button>
        <span class="veh-badge" style="background:var(--emerald-soft); color:var(--emerald);">${catMeta?.icon || '📍'} ${escapeHtml(catMeta?.label || p.badge)}</span>
      </div>

      <div class="card prem-card" style="border-color: rgba(16,185,129,0.35);">
        <div class="prem-img-wrap" style="height:155px;">
          <img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" />
          <div class="prem-img-grad"></div>
          <span class="prem-top-left">${escapeHtml(p.weatherTag || p.badge)}</span>
          <button class="prem-heart-btn ${isSaved ? 'saved' : ''}" data-save-place="${p.id}" title="Save to Trip">${isSaved ? '♥' : '♡'}</button>
          <div class="prem-bottom-row">
            <div>
              <div style="font-weight:900; font-size:16px; line-height:1.2;">${escapeHtml(p.name)}</div>
              <div style="font-size:11px; opacity:0.9;">📍 ${escapeHtml(p.area)}</div>
            </div>
            <span class="prem-dist-pill">${p.distanceFromDdnKm} km • ${escapeHtml(p.travelTimeLabel)}</span>
          </div>
        </div>
        <div class="prem-card-body">
          ${closedWarn ? `<div style="padding:5px 8px; border-radius:7px; background:var(--coral-soft); color:var(--coral); font-size:11px; font-weight:800; margin-bottom:6px;">${escapeHtml(closedWarn)}</div>` : ''}
          ${aartiAdv ? `<div style="padding:5px 8px; border-radius:7px; background:var(--amber-soft); color:var(--amber); font-size:11px; font-weight:800; margin-bottom:6px;">${escapeHtml(aartiAdv)}</div>` : ''}
          <p style="font-size:12px; color:var(--text); line-height:1.45;">${escapeHtml(p.description)}</p>
        </div>
      </div>

      <div class="card" style="font-size:11.5px; line-height:1.5;">
        <div class="card-title"><span>🕒 Timings, Best Time, Entry &amp; Checklist</span></div>
        <div><strong>🕒 Timings:</strong> <span style="color:var(--sky);">${escapeHtml(p.timings)}</span></div>
        ${p.bestTime ? `<div><strong>✨ Best Time:</strong> ${escapeHtml(p.bestTime)}</div>` : ''}
        <div><strong>🎟️ Entry / Pass:</strong> ${escapeHtml(p.entryFee || 'Free Entry')}</div>
        ${(p.checklist || []).length ? `<div class="cp-pref-pills" style="margin-top:6px;">${p.checklist.map(c => `<span class="cp-pref highlight">${escapeHtml(c)}</span>`).join('')}</div>` : ''}
        ${p.visitorTip ? `<div style="margin-top:6px; padding:6px 8px; border-radius:8px; background:var(--amber-soft); color:var(--amber); font-size:11px;">💡 <strong>Tip:</strong> ${escapeHtml(p.visitorTip)}</div>` : ''}
      </div>

      <div class="card" style="font-size:11.5px; line-height:1.45;">
        <div class="card-title"><span>🍽️ Paas Kya Khayein? &amp; Highlights</span></div>
        <div><strong>🍛 Famous Food:</strong> <span style="color:var(--text-muted);">${escapeHtml(p.foodNearby || 'Local Dehradun cafes nearby')}</span></div>
        ${(p.highlights || []).length ? `<div class="cp-pref-pills" style="margin-top:6px;">${p.highlights.map(h => `<span class="cp-pref">✓ ${escapeHtml(h)}</span>`).join('')}</div>` : ''}
      </div>

      <div class="card">
        <div class="card-title"><span>🚌 Wahan Kaise Jaayein? (Vikram, Bus &amp; Cab)</span></div>
        <div style="padding:5px 8px; border-radius:7px; background:var(--surface); border:1px solid var(--border); font-size:11px; margin-bottom:6px;">
          <strong>🛺 Budget Local Route:</strong> <span style="color:var(--emerald);">${escapeHtml(p.vikramRoute || p.howToReach)}</span>
        </div>
        ${(p.transportOptions || []).map(t => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:5px 0; border-bottom:1px dashed var(--border); font-size:11.5px;">
            <div>
              <strong>${escapeHtml(t.mode)}</strong>
              <div style="color:var(--text-muted); font-size:10.5px;">${escapeHtml(t.detail)}</div>
            </div>
            <strong style="color:var(--emerald); white-space:nowrap;">${escapeHtml(t.approxFare)}</strong>
          </div>
        `).join('')}
      </div>

      <div class="card" style="border-color: var(--emerald);">
        <div class="card-title"><span>⚡ Yahan ke liye turant book karein:</span></div>
        <div class="trip-mode-toggle">
          <button class="trip-mode-btn ${this.tripMode === 'oneway' ? 'active' : ''}" data-trip-mode="oneway">🚕 One-Way Drop</button>
          <button class="trip-mode-btn ${this.tripMode === 'roundtrip' ? 'active' : ''}" data-trip-mode="roundtrip">🔄 Round-Trip + Wait (~₹${p.roundTripFare || 500})</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <button class="btn btn-primary btn-block" id="btnPlaceCab">
            ${this.tripMode === 'roundtrip' ? `🔄 Book Round-Trip Sightseeing Cab (~₹${p.roundTripFare || 500})` : '🚕 Is Jagah ke liye Cab Book Karein'}
          </button>
          <div class="inline-row">
            <button class="btn btn-emerald btn-sm" id="btnPlaceCarpool" style="flex:1;">🚘 Car Share</button>
            <button class="btn btn-outline btn-sm" id="btnPlaceStay" style="flex:1;">🏨 Hotels</button>
            <button class="btn btn-outline btn-sm" id="btnPlaceMap" style="flex:1;">📍 Map</button>
          </div>
        </div>
      </div>

      ${nearbyList.length ? `
        <div class="card">
          <div class="card-title"><span>📍 Yahan ke Paas Aur Kya Hai?</span></div>
          <div class="nearby-mini-grid">
            ${nearbyList.map(np => `
              <button class="nearby-mini-card" data-place-nav="${np.id}">
                <img src="${escapeHtml(np.imageUrl)}" alt="${escapeHtml(np.name)}" loading="lazy" />
                <span>${escapeHtml(np.name.slice(0, 24))}<br><small style="color:var(--emerald);">${np.distanceFromDdnKm} km</small></span>
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="inline-row" style="margin-top:4px;">
        <button class="btn btn-outline btn-sm" ${prevPlace ? `data-place-nav="${prevPlace.id}"` : 'disabled'} style="flex:1;">← ${prevPlace ? escapeHtml(prevPlace.name.slice(0, 18)) : 'Start'}</button>
        <button class="btn btn-outline btn-sm" ${nextPlace ? `data-place-nav="${nextPlace.id}"` : 'disabled'} style="flex:1;">${nextPlace ? escapeHtml(nextPlace.name.slice(0, 18)) : 'End'} →</button>
      </div>
    `;
  }

  renderHubDetail() {
    const hubs = this.app.state.connectedHubs || [];
    const idx = hubs.findIndex(x => x.id === this.selectedHubId);
    const hb = idx >= 0 ? hubs[idx] : null;
    if (!hb) return this.renderExplore();
    const prevHb = idx > 0 ? hubs[idx - 1] : null;
    const nextHb = idx >= 0 && idx < hubs.length - 1 ? hubs[idx + 1] : null;
    const aartiAdv = this.getGangaAartiAdvisory(hb.name);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="explore">← Connected Hubs</button>
        <span class="veh-badge" style="background:var(--emerald-soft); color:var(--emerald);">Connected Hub Guide</span>
      </div>

      <div class="card prem-card" style="border-color: rgba(16,185,129,0.38);">
        <div class="prem-img-wrap" style="height:155px;">
          <img src="${escapeHtml(hb.imageUrl)}" alt="${escapeHtml(hb.name)}" />
          <div class="prem-img-grad"></div>
          <span class="prem-top-left">${escapeHtml(hb.weatherTag || 'Uttarakhand Hub')}</span>
          <div class="prem-bottom-row">
            <div>
              <div style="font-weight:900; font-size:17px;">🏔️ ${escapeHtml(hb.name)}</div>
              <div style="font-size:11px; opacity:0.9;">${escapeHtml(hb.distance || hb.subtitle)}</div>
            </div>
            <span class="prem-dist-pill">${escapeHtml(hb.travelTime || '')}</span>
          </div>
        </div>
        <div class="prem-card-body">
          ${aartiAdv ? `<div style="padding:5px 8px; border-radius:7px; background:var(--amber-soft); color:var(--amber); font-size:11px; font-weight:800; margin-bottom:6px;">${escapeHtml(aartiAdv)}</div>` : ''}
          <p style="font-size:12px; color:var(--text); line-height:1.45;">${escapeHtml(hb.description || hb.subtitle)}</p>
        </div>
      </div>

      <div class="card" style="font-size:11.5px; line-height:1.5;">
        <div class="card-title"><span>🕒 Timings, Checklist &amp; Famous Food</span></div>
        <div><strong>🕒 Timings:</strong> <span style="color:var(--sky);">${escapeHtml(hb.timings || 'Open Daily')}</span></div>
        <div><strong>✨ Best Time:</strong> ${escapeHtml(hb.bestTime || 'Year Round')}</div>
        ${hb.foodNearby ? `<div><strong>🍽️ Must Try Food:</strong> <span style="color:var(--text-muted);">${escapeHtml(hb.foodNearby)}</span></div>` : ''}
        ${(hb.checklist || []).length ? `<div class="cp-pref-pills" style="margin-top:6px;">${hb.checklist.map(c => `<span class="cp-pref highlight">${escapeHtml(c)}</span>`).join('')}</div>` : ''}
        ${hb.visitorTip ? `<div style="margin-top:6px; padding:6px 8px; border-radius:8px; background:var(--amber-soft); color:var(--amber); font-size:11px;">💡 <strong>Tip:</strong> ${escapeHtml(hb.visitorTip)}</div>` : ''}
      </div>

      ${(hb.highlights || []).length ? `
        <div class="card">
          <div class="card-title"><span>📸 Must-Visit Spots in ${escapeHtml(hb.name)}</span></div>
          <div class="cp-pref-pills" style="margin-top:0;">${hb.highlights.map(s => `<span class="cp-pref highlight">✓ ${escapeHtml(s)}</span>`).join('')}</div>
        </div>
      ` : ''}

      <div class="card">
        <div class="card-title"><span>🚆 Dehradun se Kaise Jaayein?</span></div>
        ${(hb.transportOptions || []).map(t => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:5px 0; border-bottom:1px dashed var(--border); font-size:11.5px;">
            <div>
              <strong>${escapeHtml(t.mode)}</strong>
              <div style="color:var(--text-muted); font-size:10.5px;">${escapeHtml(t.detail)}</div>
            </div>
            <strong style="color:var(--emerald); white-space:nowrap;">${escapeHtml(t.approxFare)}</strong>
          </div>
        `).join('')}
      </div>

      <div class="card" style="border-color: var(--emerald);">
        <div class="card-title"><span>🧳 ${escapeHtml(hb.name)} Trip Book Karein:</span></div>
        <div class="trip-mode-toggle">
          <button class="trip-mode-btn ${this.tripMode === 'oneway' ? 'active' : ''}" data-trip-mode="oneway">🚕 One-Way</button>
          <button class="trip-mode-btn ${this.tripMode === 'roundtrip' ? 'active' : ''}" data-trip-mode="roundtrip">🔄 Round-Trip (~₹${hb.roundTripFare || 1750})</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <button class="btn btn-primary btn-block" id="btnHubPrimaryPlan">${escapeHtml(hb.btnLabel)} →</button>
          <div class="inline-row">
            <button class="btn btn-emerald btn-sm" id="btnHubCarpool" style="flex:1;">🚘 Car Share</button>
            <button class="btn btn-outline btn-sm" id="btnHubCab" style="flex:1;">🚕 Cab</button>
            <button class="btn btn-outline btn-sm" id="btnHubBus" style="flex:1;">🚌 Bus/Train</button>
            <button class="btn btn-outline btn-sm" id="btnHubHotel" style="flex:1;">🏨 Stay</button>
          </div>
        </div>
      </div>

      <div class="inline-row">
        <button class="btn btn-outline btn-sm" ${prevHb ? `data-open-hub="${prevHb.id}"` : 'disabled'} style="flex:1;">← ${prevHb ? escapeHtml(prevHb.name) : 'Start'}</button>
        <button class="btn btn-outline btn-sm" ${nextHb ? `data-open-hub="${nextHb.id}"` : 'disabled'} style="flex:1;">${nextHb ? escapeHtml(nextHb.name) : 'End'} →</button>
      </div>
    `;
  }

  // ================= 5B. RENT & SALE PROPERTY HUB =================
  renderPropertyHub() {
    const allProps = this.app.state.properties || [];
    const q = this.propSearch.trim().toLowerCase();
    const list = allProps.filter(pr => {
      if (this.propListingFilter !== 'all' && pr.listingType !== this.propListingFilter) return false;
      if (this.propTypeFilter !== 'all' && pr.propertyType !== this.propTypeFilter) return false;
      if (q && !`${pr.title} ${pr.area} ${pr.spec} ${pr.description} ${pr.propertyType}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const types = [
      { id: 'all', label: '✨ All' },
      { id: 'flat', label: '🏢 Flats' },
      { id: 'property', label: '🏡 Villas / House' },
      { id: 'land', label: '🗺️ Land / Plots' },
      { id: 'shop', label: '🏪 Shops' }
    ];

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="home">← Home</button>
        <button class="btn btn-primary btn-sm" data-go-screen="property_post">+ Post Property</button>
      </div>
      <div class="section-heading">${this.t('Dehradun Property: Rent & Buy/Sale', 'देहरादून प्रॉपर्टी: रेंट एवं खरीद/बिक्री')}</div>
      <div class="section-sub">${this.t('Flats, Independent Houses, MDDA Land Plots & Commercial Shops.', 'फ्लैट, कोठी, MDDA प्लॉट और दुकानें किराए व खरीद के लिए।')}</div>

      ${renderPropertyToolsStrip(this)}

      <div class="sub-tabs" style="grid-template-columns: repeat(3, 1fr);">
        <button class="sub-tab-btn ${this.propListingFilter === 'all' ? 'active' : ''}" data-prop-listing="all">All (${allProps.length})</button>
        <button class="sub-tab-btn ${this.propListingFilter === 'rent' ? 'active' : ''}" data-prop-listing="rent">🔑 Rent</button>
        <button class="sub-tab-btn ${this.propListingFilter === 'sale' ? 'active' : ''}" data-prop-listing="sale">🏷️ Buy / Sale</button>
      </div>

      <div style="margin-bottom:6px;">
        <input class="input" id="propHubSearch" placeholder="Search Rajpur Rd, Sahastradhara, 2BHK, Plot, Shop..." value="${escapeHtml(this.propSearch)}" />
      </div>

      <div class="mood-strip">
        ${types.map(tp => `
          <button class="mood-pill ${this.propTypeFilter === tp.id ? 'active' : ''}" data-prop-type="${tp.id}">${tp.label}</button>
        `).join('')}
      </div>

      ${list.length === 0 ? `
        <div class="card" style="text-align:center; padding:18px 10px; font-size:12px; color:var(--text-muted);">
          Koi property match nahi hui. Filter badlein ya "+ Post Property" se apni property list karein.
        </div>
      ` : list.map(pr => `
        <div class="card place-click-card prem-card" data-open-prop="${pr.id}">
          <div class="prem-img-wrap" style="height:105px;">
            <img src="${escapeHtml(pr.imageUrl)}" alt="${escapeHtml(pr.title)}" loading="lazy" />
            <div class="prem-img-grad"></div>
            <span class="prem-top-left ${pr.listingType === 'rent' ? 'prop-badge-rent' : 'prop-badge-sale'}">${pr.listingType === 'rent' ? '🔑 FOR RENT' : '🏷️ FOR SALE'}</span>
            <div class="prem-bottom-row">
              <div>
                <div class="prem-title">${escapeHtml(pr.title)}</div>
                <div style="font-size:10px; opacity:0.9;">📍 ${escapeHtml(pr.area)}</div>
              </div>
              <span class="prem-dist-pill">${escapeHtml(pr.priceLabel)}</span>
            </div>
          </div>
          <div class="prem-card-body">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:11px; margin-bottom:4px;">
              <strong style="color:var(--sky);">${escapeHtml(pr.areaSize)}</strong>
              <span style="color:var(--emerald); font-weight:700;">✓ ${escapeHtml(pr.verifiedBadge)}</span>
            </div>
            <div style="font-size:11px; color:var(--text-muted); margin-bottom:6px;">${escapeHtml(pr.spec)}</div>
            <div class="inline-row">
              <button class="btn btn-outline btn-sm" data-open-prop-btn="${pr.id}" style="flex:1;">Details Dekhein →</button>
              <button class="btn btn-primary btn-sm" data-prop-visit-quick="${pr.id}" style="flex:1;">Site Visit Book</button>
            </div>
          </div>
        </div>
      `).join('')}
    `;
  }

  renderPropertyDetail() {
    const all = this.app.state.properties || [];
    const idx = all.findIndex(x => x.id === this.selectedPropertyId);
    const pr = idx >= 0 ? all[idx] : null;
    if (!pr) return this.renderPropertyHub();
    const prevP = idx > 0 ? all[idx - 1] : null;
    const nextP = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="property">← Back to Properties</button>
        <span class="veh-badge ${pr.listingType === 'rent' ? 'prop-badge-rent' : 'prop-badge-sale'}">${pr.listingType === 'rent' ? 'FOR RENT' : 'FOR SALE'}</span>
      </div>

      <div class="card prem-card" style="border-color: var(--border-strong);">
        <div class="prem-img-wrap" style="height:150px;">
          <img src="${escapeHtml(pr.imageUrl)}" alt="${escapeHtml(pr.title)}" />
          <div class="prem-img-grad"></div>
          <span class="prem-top-left">${escapeHtml(pr.verifiedBadge)}</span>
          <div class="prem-bottom-row">
            <div>
              <div style="font-weight:900; font-size:15.5px; line-height:1.2;">${escapeHtml(pr.title)}</div>
              <div style="font-size:11px; opacity:0.9;">📍 ${escapeHtml(pr.area)}</div>
            </div>
            <span class="prem-dist-pill">${escapeHtml(pr.priceLabel)}</span>
          </div>
        </div>
        <div class="prem-card-body">
          <div style="display:flex; justify-content:space-between; font-size:11.5px; margin-bottom:5px;">
            <span><strong>📐 Area:</strong> ${escapeHtml(pr.areaSize)}</span>
            <span style="color:var(--sky); font-weight:700;">${escapeHtml(pr.furnishing)}</span>
          </div>
          <p style="font-size:12px; color:var(--text-muted); line-height:1.45;">${escapeHtml(pr.description)}</p>
        </div>
      </div>

      <div class="card" style="font-size:11.5px; line-height:1.5;">
        <div class="card-title"><span>📋 Property Specs &amp; Owner Details</span></div>
        <div><strong>🏗️ Spec:</strong> ${escapeHtml(pr.spec)}</div>
        <div><strong>🚆 Location:</strong> ${escapeHtml(pr.distanceFromStation)}</div>
        <div><strong>🕒 Visit Timings:</strong> <span style="color:var(--sky);">${escapeHtml(pr.visitTimings)}</span></div>
        <div><strong>👤 Listed By:</strong> ${escapeHtml(pr.ownerName)} (${escapeHtml(pr.ownerPhone)})</div>
        <div class="cp-pref-pills" style="margin-top:6px;">
          ${(pr.highlights || []).map(h => `<span class="cp-pref highlight">✓ ${escapeHtml(h)}</span>`).join('')}
        </div>
      </div>

      <div class="card" style="border-color: var(--emerald);">
        <div class="card-title"><span>📅 Free Site Visit Book Karein</span></div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <div class="inline-row">
            <input class="input" id="pvDate" type="date" value="${escapeHtml(this.travelDate)}" style="flex:1;" />
            <input class="input" id="pvTime" type="time" value="11:00" style="flex:0.8;" />
          </div>
          <input class="input" id="pvNote" placeholder="Note: e.g. Looking for immediate shift / loan check..." />
          <button class="btn btn-emerald btn-block" id="btnSchedulePropVisit">📅 Confirm Free Site Visit</button>
          <div class="inline-row">
            <button class="btn btn-primary btn-sm" id="btnPropCab" style="flex:1;">🚕 Site Visit Cab Book</button>
            <button class="btn btn-outline btn-sm" data-call-num="${escapeHtml(pr.ownerPhone)}|${escapeHtml(pr.ownerName)}" style="flex:1;">📞 Call Owner</button>
          </div>
        </div>
      </div>

      <div class="inline-row">
        <button class="btn btn-outline btn-sm" ${prevP ? `data-open-prop="${prevP.id}"` : 'disabled'} style="flex:1;">← ${prevP ? escapeHtml(prevP.title.slice(0, 16)) : 'Start'}</button>
        <button class="btn btn-outline btn-sm" ${nextP ? `data-open-prop="${nextP.id}"` : 'disabled'} style="flex:1;">${nextP ? escapeHtml(nextP.title.slice(0, 16)) : 'End'} →</button>
      </div>
    `;
  }

  renderPropertyPostPage() {
    const landmarks = this.app.state.map?.landmarks || [];
    return `
      <button class="btn btn-outline btn-sm" data-go-screen="property" style="margin-bottom:6px;">← Back to Properties</button>
      <div class="section-heading">🏢 Post Free Dehradun Property</div>
      <div class="section-sub">Rent ya Sale ke liye apna Flat, Property, Land ya Shop list karein.</div>

      <div class="card">
        <form id="postPropPageForm" style="display:flex; flex-direction:column; gap:8px;">
          <div class="inline-row">
            <select class="input" id="ppListing">
              <option value="rent">🔑 For Rent (Kiraye Par)</option>
              <option value="sale">🏷️ For Sale (Bechna Hai)</option>
            </select>
            <select class="input" id="ppType">
              <option value="flat">🏢 Flat / Apartment</option>
              <option value="property">🏡 Property / Villa</option>
              <option value="land">🗺️ Land / Plot</option>
              <option value="shop">🏪 Shop / Commercial</option>
            </select>
          </div>
          <input class="input" id="ppTitle" placeholder="Title (e.g. 2 BHK Flat / 150 Gaj Plot / Main Rd Shop)" required />
          <input class="input" id="ppArea" placeholder="Locality / Area (e.g. Rajpur Rd, Sahastradhara, GMS Rd)" required />
          <div class="inline-row">
            <input class="input" id="ppPrice" type="number" min="1000" placeholder="Price ₹ (Rent/mo or Total ₹)" required />
            <input class="input" id="ppSize" placeholder="Size (e.g. 1200 sq.ft / 200 Gaj)" required />
          </div>
          <select class="input" id="ppNode">
            ${landmarks.slice(0, 12).map(n => `<option value="${n.id}">Near ${escapeHtml(n.name)}</option>`).join('')}
          </select>
          <input class="input" id="ppSpec" placeholder="Highlights (e.g. MDDA Approved, Furnished, Parking)" />
          <button class="btn btn-primary btn-block" type="submit">🚀 Publish Property Listing</button>
        </form>
      </div>
    `;
  }

  // ================= 5. DIRECT TRAVEL & STAY BOOKING (LAYER 4) =================
  renderTravelHub() {
    const services = [
      { id: 'carpool',    ico: '🚘', title: 'Car Sharing',    sub: 'Shared ride — kam kharch' },
      { id: 'cab',        ico: '🚕', title: 'Local Cab',      sub: 'Instant pickup / Full day' },
      { id: 'bus',        ico: '🚌', title: 'Bus Tickets',    sub: 'Volvo, AC & UTC' },
      { id: 'train',      ico: '🚆', title: 'Train Tickets',  sub: 'Dehradun & Haridwar' },
      { id: 'helicopter', ico: '🚁', title: 'Helicopter',     sub: 'Char Dham & Joyrides' },
      { id: 'hotel',      ico: '🏨', title: 'Hotels & Rooms', sub: 'Budget, Family & Hourly' }
    ];

    const catalog = this.app.state.travelCatalog || {};
    const optionsList = catalog[this.travelService] || [];

    return `
      <button class="btn btn-outline btn-sm" data-go-screen="home" style="margin-bottom:6px;">← Home</button>
      <div class="section-heading">${this.t('Travel & Stay Booking', 'ट्रैवल एवं स्टे बुकिंग')}</div>
      <div class="section-sub">${this.t('Aapko kya book karna hai?', 'आपको क्या बुक करना है?')}</div>

      <div class="card place-click-card" data-go-screen="partner_hub" style="padding:8px 10px; margin-bottom:8px; border-color:rgba(16,185,129,0.35); display:flex; justify-content:space-between; align-items:center; gap:8px; cursor:pointer;">
        <div style="font-size:11.5px;"><strong>🤝 Hotel, PG, Scooty ya Bus Owner hain?</strong><div style="color:var(--text-muted); font-size:10.5px;">Apni real rooms, beds &amp; rates live list karein.</div></div>
        <span class="btn btn-emerald btn-sm" style="white-space:nowrap;">+ List Stock →</span>
      </div>

      <div class="service-grid-6">
        ${services.map(s => `
          <button class="svc-tile ${this.travelService === s.id ? 'active' : ''}" data-svc-type="${s.id}">
            <div class="svc-ico">${s.ico}</div>
            <div class="svc-title">${s.title}</div>
            <div class="svc-sub">${s.sub}</div>
          </button>
        `).join('')}
      </div>

      ${renderTravelToolsStrip(this)}

      <div class="card" style="margin-top:8px;">
        <div style="display:flex; flex-direction:column; gap:6px;">
          <div>
            <label class="loc-label">Kahan se? (Pickup)</label>
            <input class="input" id="trvPickup" value="${escapeHtml(this.travelPickup)}" placeholder="Dehradun ISBT / Railway Station" />
          </div>
          <div>
            <label class="loc-label">Kahan tak? (Drop)</label>
            <input class="input" id="trvDrop" value="${escapeHtml(this.travelDrop)}" placeholder="Mussoorie / Max Hospital / Haridwar" />
          </div>
          <div class="inline-row">
            <div style="flex:1.2;">
              <label class="loc-label">Date &amp; Time</label>
              <input class="input" id="trvDate" type="date" value="${escapeHtml(this.travelDate)}" />
            </div>
            <div style="flex:0.8;">
              <label class="loc-label">Time</label>
              <input class="input" id="trvTime" type="time" value="${escapeHtml(this.travelTime)}" />
            </div>
            <div style="flex:0.9;">
              <label class="loc-label">Kitne log? (Seats)</label>
              <select class="input" id="trvSeats">
                ${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${this.travelSeats === n ? 'selected' : ''}>${n} Seat${n > 1 ? 's' : ''}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="quick-chips" style="margin:2px 0;">
            ${[
              ['Dehradun ISBT', 'Mussoorie Mall Road', '🏔️ Mussoorie'],
              ['Dehradun Junction', 'Haridwar / Rishikesh', '🪔 Haridwar/Rishikesh'],
              ['Dehradun City', 'Jolly Grant Airport', '✈️ Airport'],
              ['Sahastradhara Heliport', 'Kedarnath Dham', '🚁 Kedarnath']
            ].map(([pk, dr, lbl]) => `<button type="button" class="chip-btn" data-trv-route-preset="${escapeHtml(pk)}|${escapeHtml(dr)}">${lbl}</button>`).join('')}
          </div>
          <button class="btn btn-primary btn-block" id="btnShowTravelOpts">Available Options Dekhein</button>
        </div>
      </div>

      <div class="card" style="padding:8px 10px; margin-top:8px;">
        <div class="card-title"><span>🧭 Open Full Service Hubs</span></div>
        <div class="quick-chips" style="margin-top:0;">
          <button class="chip-btn" data-go-screen="svc_carpool_hub">🚘 Car Share Hub</button>
          <button class="chip-btn" data-go-screen="svc_cab_hub">🚕 Local Cab Hub</button>
          <button class="chip-btn" data-go-screen="svc_bus_seatmap">🚌 Volvo Seat Map</button>
          <button class="chip-btn" data-go-screen="svc_train_status">🚆 Train Halts &amp; Tatkal</button>
          <button class="chip-btn" data-go-screen="trv_pnr_lookup">🔍 Live PNR Lookup</button>
          <button class="chip-btn" data-go-screen="svc_heli_manifest">🚁 Heli Manifest</button>
          <button class="chip-btn" data-go-screen="svc_hotel_compare">🏨 Hotel Compare</button>
          <button class="chip-btn" data-go-screen="svc_flight_hub" style="border-color:var(--sky); color:var(--sky);">✈️ DED Flights (Travelpayouts)</button>
        </div>
      </div>

      ${this.showTravelOptions ? this.renderTravelOptions(optionsList) : ''}
    `;
  }

  renderTravelOptions(optionsList) {
    if (this.travelService === 'carpool') {
      const qDrop = this.travelDrop.trim().toLowerCase();
      const cps = (this.app.state.carpools || []).filter(c => {
        if (c.status !== 'open' || c.availableSeats <= 0) return false;
        if (qDrop && !`${c.to} ${c.from} ${(c.stopovers || []).join(' ')}`.toLowerCase().includes(qDrop)) return false;
        return true;
      });
      return `
        <div class="card">
          <div class="card-title"><span>🚘 Car Sharing Options (${cps.length})</span><button class="btn btn-outline btn-sm" id="btnOpenFullCarpool">Open Full Carpool</button></div>
          ${cps.length === 0 ? `<div style="font-size:12.5px; color:var(--text-muted);">No exact carpool match — click "Open Full Carpool" to see all rides or publish yours.</div>` : cps.map(cp => `
            <div class="place-click-card" data-open-cp-book="${cp.id}" style="display:flex; justify-content:space-between; align-items:center; padding:8px 4px; border-bottom:1px solid var(--border); font-size:12.5px; cursor:pointer;">
              <div>
                <strong>${escapeHtml(cp.from)} → ${escapeHtml(cp.to)}</strong>
                <div style="font-size:11.5px; color:var(--text-muted);">${cp.date} ${cp.departureTime} • ${escapeHtml(cp.driverName)} • ${cp.availableSeats} seats left</div>
              </div>
              <button class="btn btn-emerald btn-sm" data-open-cp-book="${cp.id}">₹${cp.pricePerSeat}</button>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (this.travelService === 'cab') {
      return `
        <div class="card place-click-card" id="btnLaunchLiveCabCard" style="border-color: var(--emerald); cursor:pointer;">
          <div class="card-title"><span>🚕 Local Cab (Instant Pickup / Full Day)</span><button class="btn btn-outline btn-sm" data-go-screen="svc_cab_hub">Quick Packs →</button></div>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">
            Book Bike Moto, Auto, Mini, Prime Sedan, SUV or EV Green with live GPS tracking &amp; OTP verification.
          </p>
          <button class="btn btn-primary btn-block" id="btnLaunchLiveCab">🚕 Launch Live Cab Map &amp; Book</button>
        </div>
      `;
    }

    const svcHubScreen = { bus: 'svc_bus_hub', train: 'svc_train_hub', helicopter: 'svc_heli_hub', hotel: 'svc_hotel_hub' }[this.travelService] || 'travel';
    const heroImg = TRAVEL_HERO_IMAGES[this.travelService] || TRAVEL_HERO_IMAGES.bus;
    const hotelQuickSearchHtml = this.travelService === 'hotel' ? `
      <form id="frmTravelHotelQuickSearch" class="card" style="border-color:rgba(16,185,129,0.45); margin-bottom:8px;">
        <div class="card-title"><span>🔍 Live Hotel Search (Connected API)</span><button type="button" class="btn btn-outline btn-sm" data-go-screen="svc_hotel_hub">Full Hotel Hub →</button></div>
        <div class="inline-row" style="gap:6px;">
          <input class="input" id="inpTravelHotelQ" value="${escapeHtml(this.bdQuery?.q || '')}" placeholder="Search Dehradun, Mussoorie, Rishikesh, Haridwar or hotel..." style="flex:1;" />
          <button class="btn btn-emerald btn-sm" type="submit">Search →</button>
        </div>
      </form>
    ` : '';
    return `
      ${hotelQuickSearchHtml}
      <div class="card">
        <div class="card-title"><span>Available ${this.travelService.toUpperCase()} Options (${optionsList.length})</span><button class="btn btn-outline btn-sm" data-go-screen="${svcHubScreen}">Full ${this.travelService.toUpperCase()} Hub →</button></div>
        ${optionsList.map(opt => `
          <div class="place-click-card" data-open-travel-opt="${this.travelService}|${opt.id}" style="display:flex; justify-content:space-between; align-items:center; gap:9px; padding:8px 4px; border-bottom:1px solid var(--border);">
            <img class="place-thumb" src="${heroImg}" alt="${escapeHtml(opt.operator)}" style="width:62px; height:48px;" />
            <div style="flex:1; min-width:0;">
              <div style="font-weight:800; font-size:12.5px;">${escapeHtml(opt.operator)}</div>
              <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(opt.route)}</div>
              <div style="font-size:10.5px; color:var(--sky); margin-top:2px;">${escapeHtml(opt.dep)} • ${escapeHtml(opt.dur)} • ${escapeHtml(opt.type)}</div>
            </div>
            <div style="text-align:right; flex-shrink:0;">
              <div style="font-weight:900; font-size:14px; color:var(--emerald);">₹${opt.price}</div>
              <button class="btn btn-primary btn-sm" data-open-travel-opt="${this.travelService}|${opt.id}" style="margin-top:3px;">Details →</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderTravelDetail() {
    const sel = this.selectedTravelOpt;
    if (!sel) return this.renderTravelHub();
    const list = (this.app.state.travelCatalog || {})[sel.svc] || [];
    const opt = list.find(x => x.id === sel.id);
    if (!opt) return this.renderTravelHub();

    const heroImg = TRAVEL_HERO_IMAGES[sel.svc] || TRAVEL_HERO_IMAGES.bus;
    const subtotal = opt.price * this.travelSeats;
    const taxes = Math.round(subtotal * 0.05);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="travel">← All ${escapeHtml(sel.svc.toUpperCase())} Options</button>
        <span class="veh-badge" style="background:var(--emerald-soft); color:var(--emerald);">${opt.seatsLeft} left</span>
      </div>

      <div class="card prem-card">
        <div class="prem-img-wrap" style="height:135px;">
          <img src="${heroImg}" alt="${escapeHtml(opt.operator)}" />
          <div class="prem-img-grad"></div>
          <span class="prem-top-left">${escapeHtml(opt.type)}</span>
          <div class="prem-bottom-row">
            <div>
              <div style="font-weight:900; font-size:15.5px;">${escapeHtml(opt.operator)}</div>
              <div style="font-size:11px; opacity:0.9;">${escapeHtml(opt.route)}</div>
            </div>
            <span class="prem-dist-pill">₹${opt.price}</span>
          </div>
        </div>
      </div>

      <div class="card" style="font-size:12px; line-height:1.5;">
        <div class="card-title"><span>🕒 Schedule &amp; Boarding Details</span></div>
        <div><strong>Departure:</strong> <span style="color:var(--sky);">${escapeHtml(opt.dep)}</span></div>
        <div><strong>Duration / Stay:</strong> ${escapeHtml(opt.dur)}</div>
        <div><strong>Class / Room Type:</strong> ${escapeHtml(opt.type)}</div>
        <div><strong>Pickup Hub:</strong> ${escapeHtml(this.travelPickup || 'Dehradun Junction / ISBT')}</div>
      </div>

      <div class="card" style="border-color: var(--emerald);">
        <div class="card-title"><span>🎫 Fare &amp; Seat Summary</span></div>
        <div class="inline-row" style="margin-bottom:8px;">
          <div style="flex:1;"><label class="loc-label">Date</label><input class="input" id="tdDate" type="date" value="${escapeHtml(this.travelDate)}" /></div>
          <div style="flex:0.8;"><label class="loc-label">Seats / Qty</label>
            <select class="input" id="tdSeats">
              ${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}" ${this.travelSeats === n ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="kv-row muted"><span>Subtotal (${this.travelSeats} × ₹${opt.price})</span><span>₹${subtotal}</span></div>
        <div class="kv-row muted"><span>Taxes (5%)</span><span>₹${taxes}</span></div>
        <div class="kv-row total"><span>Total Fare</span><span style="color:var(--emerald);">₹${subtotal + taxes}</span></div>
        <button class="btn btn-primary btn-block" id="btnProceedCheckoutFromDetail" style="margin-top:8px;">Proceed to Confirm Booking →</button>
      </div>
    `;
  }

  // ================= FINAL CHECKOUT & TICKET SCREENS =================
  renderCheckout() {
    const item = this.checkoutItem;
    if (!item) return this.renderTravelHub();
    const user = this.app.getCurrentUser();
    const subtotal = item.unitPrice * this.travelSeats;
    const promo = (this.app.state.promos || []).find(p => p.code === (this.checkoutPromo || '').trim().toUpperCase() && p.active && subtotal >= (p.minFare || 0));
    const discount = promo ? (promo.type === 'percent' ? Math.min(promo.maxDiscount || 200, Math.round((subtotal * promo.value) / 100)) : Math.min(subtotal, promo.value)) : 0;
    const taxable = Math.max(0, subtotal - discount);
    const taxes = Math.round(taxable * 0.05);
    const total = Math.max(1, taxable + taxes);
    const activePromos = (this.app.state.promos || []).filter(p => p.active);

    return `
      <button class="btn btn-outline btn-sm" data-go-screen="travel" style="margin-bottom:8px;">← Change Option</button>
      <div class="section-heading">Booking Confirm Karein</div>
      <div class="section-sub">Route / Room Details, Promo Code &amp; Total Fare review karein.</div>

      <div class="card">
        <div class="card-title"><span>Route / Room Details</span><span class="veh-badge">${escapeHtml(item.serviceType.toUpperCase())}</span></div>
        <div style="font-weight:800; font-size:15px;">${escapeHtml(item.title)}</div>
        <div style="font-size:12px; color:var(--text-muted); margin:4px 0 8px;">${escapeHtml(item.routeSummary)}</div>
        <div class="kv-row muted"><span>Date &amp; Time</span><span>${escapeHtml(this.travelDate)} • ${escapeHtml(this.travelTime)}</span></div>
        <div class="kv-row muted"><span>Seats / Qty</span><span>${this.travelSeats} × ₹${item.unitPrice}</span></div>
        ${discount > 0 ? `<div class="kv-row" style="color:var(--emerald);"><span>Promo Applied (${escapeHtml(promo.code)})</span><strong>-₹${discount}</strong></div>` : ''}
        <div class="kv-row muted"><span>Taxes (5%)</span><span>₹${taxes}</span></div>
        <div class="kv-row total"><span>Total Fare (₹)</span><span style="color:var(--emerald);">₹${total}</span></div>
        <div class="inline-row" style="margin-top:8px; gap:6px;">
          <input class="input" id="inpCheckoutPromo" placeholder="Promo Code (e.g. FIRST50)" value="${escapeHtml(this.checkoutPromo || '')}" style="text-transform:uppercase;" />
          <button class="btn btn-outline btn-sm" id="btnApplyCheckoutPromo">Apply</button>
        </div>
        ${activePromos.length ? `<div class="quick-chips" style="margin-top:6px;">${activePromos.slice(0, 3).map(p => `<button class="chip-btn" data-pick-chk-promo="${escapeHtml(p.code)}">🏷️ ${escapeHtml(p.code)}</button>`).join('')}</div>` : ''}
      </div>

      <div class="card">
        <div class="card-title"><span>Payment Options</span></div>
        <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:10px;">
          ${[
            { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
            { id: 'card', label: 'Card' },
            { id: 'pay_at_hotel', label: 'Pay at Hotel' },
            { id: 'wallet', label: `Dehradun Junction Wallet (₹${user?.walletBalance ?? 0})` }
          ].map(pm => `
            <label style="display:flex; align-items:center; gap:8px; padding:8px 10px; border:1px solid ${this.checkoutPay === pm.id ? 'var(--emerald)' : 'var(--border)'}; background:${this.checkoutPay === pm.id ? 'var(--emerald-soft)' : 'var(--surface)'}; border-radius:9px; cursor:pointer; font-size:12.5px; font-weight:600;">
              <input type="radio" name="chkPay" value="${pm.id}" ${this.checkoutPay === pm.id ? 'checked' : ''} />
              <span>${pm.label}</span>
            </label>
          `).join('')}
        </div>

        <button class="btn btn-primary btn-block" id="btnPayConfirmBooking" style="padding:11px; font-size:14px;">
          Pay &amp; Confirm Booking
        </button>
      </div>
    `;
  }

  renderSuccess() {
    const b = this.lastConfirmedBooking;
    const waText = b
      ? encodeURIComponent(`Dehradun Junction Booking Pakki!\nPNR: ${b.pnr}\nService: ${b.title}\nDate: ${b.travelDate} ${b.travelTime}\nBoarding PIN: ${b.boardingCode}\nTotal: ₹${b.totalAmount}`)
      : '';
    return `
      <div class="card" style="text-align:center; padding:20px 14px; border-color: var(--emerald);">
        <div class="success-emoji" style="font-size:40px; margin-bottom:6px;">🎉</div>
        <div style="font-size:18px; font-weight:900; color:var(--emerald); margin-bottom:6px;">Booking Pakki!</div>
        <p style="font-size:12.5px; color:var(--text); line-height:1.45; margin-bottom:12px;">
          Booking Pakki! Aapka ticket WhatsApp aur 'My Bookings' mein save ho gaya hai.
        </p>
        ${b ? `
          <div class="card" style="background:var(--surface); text-align:left; font-size:12px;">
            <div class="kv-row"><span>PNR / Ref</span><strong>${escapeHtml(b.pnr)}</strong></div>
            <div class="kv-row"><span>Service</span><strong>${escapeHtml(b.title)}</strong></div>
            <div class="kv-row"><span>Date</span><span>${escapeHtml(b.travelDate)} ${escapeHtml(b.travelTime)}</span></div>
            <div class="kv-row"><span>Fulfillment</span><strong>${b.fulfillmentStatus === 'pending_operator_pnr' ? 'Operator PNR Pending ⏳' : b.fulfillmentStatus === 'pnr_issued' ? 'PNR / Slot Issued ✅' : 'Confirmed ✅'}</strong></div>
            ${b.seatAssignment ? `<div class="kv-row"><span>Coach / Helipad</span><strong>${escapeHtml(b.seatAssignment)}</strong></div>` : ''}
            <div class="kv-row"><span>Boarding PIN</span><strong style="letter-spacing:0.2em; color:var(--emerald);">${escapeHtml(b.boardingCode)}</strong></div>
            <div class="kv-row total"><span>Total</span><span>₹${b.totalAmount}</span></div>
          </div>
          <a class="btn btn-emerald btn-block" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener" style="text-decoration:none; margin-bottom:8px;">
            💬 WhatsApp par Ticket Bhejein
          </a>
        ` : ''}
        <div class="inline-row">
          <button class="btn btn-primary" data-go-screen="my_bookings" style="flex:1;">🎫 My Bookings</button>
          <button class="btn btn-outline" data-go-screen="home" style="flex:1;">🏠 Home</button>
        </div>
      </div>
    `;
  }

  renderMyBookings() {
    const user = this.app.getCurrentUser();
    const matchStatus = (st) => {
      if (this.bookingsFilter === 'active') return ['confirmed', 'searching', 'accepted', 'arrived', 'in_progress', 'scheduled', 'open'].includes(st);
      if (this.bookingsFilter === 'cancelled') return ['cancelled', 'completed'].includes(st);
      return true;
    };
    const travel = (this.app.state.travelBookings || []).filter(b => (!user || b.userId === user.id) && matchStatus(b.status));
    const cityOrders = (this.app.state.cityOrders || []).filter(o => (!user || o.userId === user.id) && matchStatus(o.status));
    const rides = (this.app.state.rides || []).filter(r => (!user || r.riderId === user.id) && matchStatus(r.status));
    const carpools = (this.app.state.carpoolBookings || []).filter(b => (!user || b.userId === user.id) && matchStatus(b.status));
    const propInqs = (this.app.state.propertyInquiries || []).filter(i => (!user || i.userId === user.id) && matchStatus(i.status));

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px; flex-wrap:wrap;">
        <div class="section-heading">🎫 My Bookings</div>
        <div class="inline-row" style="gap:5px;">
          <button class="btn btn-outline btn-sm" data-go-screen="trv_pnr_lookup">🔍 PNR</button>
          <button class="btn btn-outline btn-sm" data-go-screen="saved_hub">❤️ Saved</button>
        </div>
      </div>
      <div class="section-sub">Tap any ticket, rental, OPD, ride, carpool or visit to manage it.</div>
      <div class="mood-strip" style="margin-bottom:9px;">
        ${[['all', 'All Passes'], ['active', 'Upcoming / Active'], ['cancelled', 'Completed / Cancelled']].map(([id, lbl]) => `
          <button class="mood-pill ${this.bookingsFilter === id ? 'active' : ''}" data-bookings-filter="${id}">${lbl}</button>
        `).join('')}
      </div>

      <div class="card">
        <div class="card-title"><span>🛵 Rentals, OPD, Tiffin &amp; Shifting (${cityOrders.length})</span><button class="btn btn-outline btn-sm" data-go-screen="rentals">Book</button></div>
        ${cityOrders.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No Scooty Rentals, OPD Slots, Tiffins or Shifting orders yet.</div>` : cityOrders.map(o => `
          <div class="place-click-card" data-open-city-order="${o.id}" style="padding:8px 4px; border-bottom:1px solid var(--border); font-size:12px;">
            <div style="display:flex; justify-content:space-between;">
              <strong>${escapeHtml(o.title)}</strong>
              <span class="status-pill ${o.status === 'confirmed' ? 'completed' : 'cancelled'}">${escapeHtml(o.status)}</span>
            </div>
            <div style="color:var(--text-muted); font-size:11px; margin:2px 0;">Code: ${escapeHtml(o.code)} • ${escapeHtml(o.scheduledDate)} • PIN: ${escapeHtml(o.verificationPin)}</div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
              <strong style="color:var(--emerald);">₹${o.totalAmount}</strong>
              <span style="font-size:11px; color:var(--sky); font-weight:700;">Open Receipt →</span>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <div class="card-title"><span>Travel &amp; Stay Tickets (${travel.length})</span></div>
        ${travel.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No Bus / Train / Hotel / Helicopter tickets yet.</div>` : travel.map(b => `
          <div class="place-click-card" data-open-booking="${b.id}" style="padding:8px 4px; border-bottom:1px solid var(--border); font-size:12px;">
            <div style="display:flex; justify-content:space-between;">
              <strong>${escapeHtml(b.title)}</strong>
              <span class="status-pill ${b.status === 'confirmed' ? 'completed' : 'cancelled'}">${b.status}</span>
            </div>
            <div style="color:var(--text-muted); font-size:11px; margin:2px 0;">PNR: ${escapeHtml(b.pnr)} • ${escapeHtml(b.travelDate)} • PIN: ${escapeHtml(b.boardingCode)}${b.seatAssignment ? ` • ${escapeHtml(b.seatAssignment)}` : ''}</div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
              <strong style="color:var(--emerald);">₹${b.totalAmount}</strong>
              <span style="font-size:11px; color:var(--sky); font-weight:700;">Open Ticket →</span>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <div class="card-title"><span>🚕 Local Cab Rides (${rides.length})</span><button class="btn btn-outline btn-sm" id="btnBkToCab">Book Cab</button></div>
        ${rides.slice(0, 6).map(r => `
          <div class="place-click-card" data-open-ride="${r.id}" style="padding:7px 4px; border-bottom:1px solid var(--border); font-size:12px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <strong>${escapeHtml(r.pickup.name)} → ${escapeHtml(r.dropoff.name)}</strong>
              <div style="font-size:11px; color:var(--text-muted);">${r.vehicleType.toUpperCase()} • ₹${r.finalFare} • ${r.status}</div>
            </div>
            <span style="font-size:11px; color:var(--emerald); font-weight:700;">Invoice →</span>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <div class="card-title"><span>🚘 BlaBla Carpool Seats (${carpools.length})</span><button class="btn btn-outline btn-sm" id="btnBkToCarpool">Find Carpool</button></div>
        ${carpools.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No carpool seats booked yet.</div>` : carpools.map(b => {
          const cp = (this.app.state.carpools || []).find(c => c.id === b.carpoolId);
          return `
            <div style="padding:7px 4px; border-bottom:1px solid var(--border); font-size:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <strong>${cp ? `${escapeHtml(cp.from)} → ${escapeHtml(cp.to)}` : `${b.seats} Seat(s)`}</strong>
                <span class="status-pill ${b.status === 'confirmed' ? 'completed' : 'searching'}">${b.status}</span>
              </div>
              <div style="font-size:11px; color:var(--text-muted); margin:2px 0;">${b.seats} Seat(s) • ₹${b.totalAmount} • Boarding OTP: <strong>${b.otp}</strong></div>
              <div class="inline-row" style="gap:6px; margin-top:5px;">
                <button class="btn btn-outline btn-sm" data-open-cp-seat="${escapeHtml(b.carpoolId)}">Open Ride →</button>
                ${b.status !== 'cancelled' ? `<button class="btn btn-danger btn-sm" data-cancel-cp-seat="${escapeHtml(b.carpoolId)}">Cancel Seat</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-title"><span>🏢 Property Site Visits (${propInqs.length})</span><button class="btn btn-outline btn-sm" data-go-screen="prop_my_inquiries">Manage Visits →</button></div>
        ${propInqs.length === 0 ? `<div style="font-size:12px; color:var(--text-muted);">No property site visits scheduled yet.</div>` : propInqs.map(i => `
          <div class="place-click-card" data-go-screen="prop_my_inquiries" style="padding:7px 4px; border-bottom:1px solid var(--border); font-size:12px;">
            <div style="display:flex; justify-content:space-between;">
              <strong>${escapeHtml(i.propertyTitle)}</strong>
              <span class="status-pill ${i.status === 'cancelled' ? 'cancelled' : 'completed'}">${escapeHtml(i.status)}</span>
            </div>
            <div style="font-size:11px; color:var(--text-muted);">📍 ${escapeHtml(i.propertyArea)} • ${escapeHtml(i.priceLabel)} • Visit: ${escapeHtml(i.visitDate)} ${escapeHtml(i.visitTime)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderBookingDetail() {
    const b = (this.app.state.travelBookings || []).find(x => x.id === this.selectedBookingId);
    if (!b) return this.renderMyBookings();
    const waText = encodeURIComponent(`Dehradun Junction Ticket\nPNR: ${b.pnr}\nService: ${b.title}\nDate: ${b.travelDate} ${b.travelTime}\nPIN: ${b.boardingCode}\nTotal: ₹${b.totalAmount}`);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="my_bookings">← Back to My Bookings</button>
        <span class="status-pill ${b.status === 'confirmed' ? 'completed' : 'cancelled'}">${escapeHtml(b.status)}</span>
      </div>
      <div class="card" style="border-color: var(--emerald);">
        <div class="card-title"><span>🎫 E-Ticket &amp; Boarding Pass</span><span>PNR: ${escapeHtml(b.pnr)}</span></div>
        <div style="font-weight:900; font-size:16px;">${escapeHtml(b.title)}</div>
        <div style="font-size:12px; color:var(--text-muted); margin:3px 0 8px;">${escapeHtml(b.routeSummary)}</div>
        <div class="kv-row muted"><span>Pickup / Drop</span><span>${escapeHtml(b.pickup)} → ${escapeHtml(b.dropoff)}</span></div>
        <div class="kv-row muted"><span>Date &amp; Time</span><span>${escapeHtml(b.travelDate)} • ${escapeHtml(b.travelTime)}</span></div>
        <div class="kv-row muted"><span>Fulfillment</span><strong>${b.fulfillmentStatus === 'pending_operator_pnr' ? 'Operator PNR Pending ⏳' : b.fulfillmentStatus === 'pnr_issued' ? 'Operator PNR Issued ✅' : 'Confirmed'}</strong></div>
        ${b.seatAssignment ? `<div class="kv-row muted"><span>Coach / Helipad Slot</span><strong>${escapeHtml(b.seatAssignment)}</strong></div>` : ''}
        <div class="kv-row muted"><span>Quantity</span><span>${b.quantity} × ₹${b.unitPrice}</span></div>
        <div class="kv-row muted"><span>Boarding PIN</span><strong style="color:var(--emerald); letter-spacing:0.2em;">${escapeHtml(b.boardingCode)}</strong></div>
        <div class="kv-row total"><span>Total (${escapeHtml(b.paymentMethod.toUpperCase())})</span><span>₹${b.totalAmount}</span></div>
      </div>
      <div class="inline-row" style="margin-bottom:8px;">
        <button class="btn btn-outline" id="btnPrintCurrentPage" style="flex:1;">🖨️ Print / Save PDF</button>
        <button class="btn btn-primary" id="btnDlBookingHtml" style="flex:1;">⬇️ Download Ticket</button>
      </div>
      <a class="btn btn-emerald btn-block" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener" style="text-decoration:none; margin-bottom:8px;">💬 Share Ticket on WhatsApp</a>
      ${b.status === 'confirmed' ? `<button class="btn btn-danger btn-block" data-cancel-tbk="${b.id}">Cancel Booking &amp; Refund</button>` : ''}
    `;
  }

  renderRideDetail() {
    const r = (this.app.state.rides || []).find(x => x.id === this.selectedRideId);
    if (!r) return this.renderMyBookings();
    const fb = r.fareBreakdown || {};

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <button class="btn btn-outline btn-sm" data-go-screen="my_bookings">← Back to My Bookings</button>
        <span class="status-pill ${r.status}">${escapeHtml(r.status)}</span>
      </div>
      <div class="card">
        <div class="card-title"><span>🧾 Dehradun Junction Ride Invoice</span><span>#${r.id.slice(-6)}</span></div>
        <div style="font-weight:800; font-size:14.5px; margin-bottom:4px;">${escapeHtml(r.pickup.name)} → ${escapeHtml(r.dropoff.name)}</div>
        <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;">${new Date(r.completedAt || r.createdAt).toLocaleString()} • ${r.vehicleType.toUpperCase()} (${r.distanceKm} km)</div>
        <div class="kv-row muted"><span>Base + Distance Fare</span><span>₹${(fb.baseFare || 0) + (fb.distanceFare || 0)}</span></div>
        <div class="kv-row muted"><span>GST &amp; Platform Fee</span><span>₹${fb.taxes || 0}</span></div>
        ${r.tip ? `<div class="kv-row muted"><span>Captain Tip</span><span>₹${r.tip}</span></div>` : ''}
        <div class="kv-row total"><span>Total Paid</span><span style="color:var(--emerald);">₹${(r.finalFare || 0) + (r.tip || 0)}</span></div>
      </div>
      <div class="inline-row">
        <button class="btn btn-outline" id="btnRideDetailPrint" style="flex:1;">🖨️ Print / PDF</button>
        <button class="btn btn-emerald" id="btnDlRideHtml" style="flex:1;">⬇️ GST Invoice</button>
        <button class="btn btn-primary" id="btnRideDetailRebook" style="flex:1;">↻ Rebook</button>
      </div>
    `;
  }

  // ================= 6. SOS & VISITOR GUIDE PAGES =================
  renderSosScreen() {
    const helplines = this.app.state.visitorEssentials?.helplines || [
      { label: 'Emergency Police / Fire', number: '112' },
      { label: 'Ambulance (Uttarakhand)', number: '108' },
      { label: 'Women Helpline', number: '1090' },
      { label: 'Tourist Info', number: '1364' }
    ];
    return `
      <div class="section-heading">🆘 SOS &amp; 24x7 Dehradun Help</div>
      <div class="section-sub">Instant emergency assistance, ambulance booking &amp; visitor support.</div>

      <div class="emergency-strip" style="margin-bottom:10px;">
        <div>
          <strong>🚨 Medical or Safety Emergency?</strong>
          <div style="font-size:11px;">Immediate dispatch to Admin Control Room</div>
        </div>
        <button class="btn btn-sm" id="btnSosOpenAmbulance" style="background:#fff; color:#b91c1c;">Book Urgent Cab</button>
      </div>

      <div class="card">
        <div class="card-title"><span>📞 Uttarakhand Emergency Helplines</span></div>
        ${helplines.map(h => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 0; border-bottom:1px solid var(--border); font-size:12.5px;">
            <span>${escapeHtml(h.label)}</span>
            <button class="btn btn-outline btn-sm" data-call-num="${escapeHtml(h.number)}|${escapeHtml(h.label)}">📞 ${escapeHtml(h.number)}</button>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <div class="card-title"><span>🧭 First-Timer Survival Guide</span></div>
        <p style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">
          Arrival instructions for Dehradun Junction, ISBT &amp; Jolly Grant Airport, plus Vikram &amp; Electric Bus fare tables.
        </p>
        <div class="inline-row" style="gap:6px; margin-bottom:6px;">
          <button class="btn btn-primary btn-sm" data-go-screen="visitor_guide" style="flex:1;">Visitor Guide →</button>
          <button class="btn btn-outline btn-sm" data-go-screen="sos_dispute" style="flex:1;">🎒 Lost Item &amp; Dispute</button>
        </div>
        <div class="inline-row" style="gap:6px;">
          <button class="btn btn-outline btn-sm" data-go-screen="sos_faqs" style="flex:1;">❓ Help &amp; FAQs</button>
          <button class="btn btn-emerald btn-sm" data-go-screen="hub_offline_pack" style="flex:1;">📶 Offline Hill Pack</button>
        </div>
      </div>
    `;
  }

  renderVisitorGuidePage() {
    const ess = this.app.state.visitorEssentials;
    if (!ess) return this.renderSosScreen();
    return `
      <button class="btn btn-outline btn-sm" data-go-screen="sos" style="margin-bottom:6px;">← Back to SOS / Help</button>
      <div class="section-heading">🧭 ${escapeHtml(ess.title)}</div>
      <div class="section-sub">${escapeHtml(ess.subtitle)}</div>

      <div class="card">
        <div class="card-title"><span>🚆 Arrival Hubs in Dehradun</span></div>
        ${(ess.arrivalHubs || []).map(h => `<div style="padding:7px 0; border-bottom:1px solid var(--border); font-size:12px;"><div style="font-weight:800;">${h.icon} ${escapeHtml(h.name)}</div><div style="color:var(--text-muted); margin-top:2px; line-height:1.4;">${escapeHtml(h.tips)}</div></div>`).join('')}
      </div>
      <div class="card">
        <div class="card-title"><span>🚌 Local Transport &amp; Approx Fares</span></div>
        ${(ess.transportGuide || []).map(t => `<div style="padding:7px 0; border-bottom:1px solid var(--border); font-size:12px;"><div style="display:flex; justify-content:space-between;"><strong>${escapeHtml(t.mode)}</strong><strong style="color:var(--emerald);">${escapeHtml(t.fare)}</strong></div><div style="color:var(--text-muted); font-size:11.5px; margin-top:2px;">${escapeHtml(t.notes)}</div></div>`).join('')}
      </div>
      <div class="card">
        <div class="card-title"><span>💡 Pro Tips for First-Timers</span></div>
        <ul style="padding-left:18px; font-size:12px; color:var(--text-muted); line-height:1.5;">${(ess.localTips || []).map(tip => `<li style="margin-bottom:4px;">${escapeHtml(tip)}</li>`).join('')}</ul>
      </div>
    `;
  }

  // ================= EVENT BINDINGS =================
  bindEvents() {
    this.container.querySelectorAll('[data-hub-theme]').forEach(b => b.addEventListener('click', () => this.app.setTheme(b.dataset.hubTheme)));
    this.container.querySelector('#btnToggleHubLang')?.addEventListener('click', () => this.toggleLang());
    this.container.querySelectorAll('[data-hub-nav]').forEach(btn => {
      btn.addEventListener('click', () => this.navigate(btn.dataset.hubNav));
    });
    this.container.querySelectorAll('[data-go-screen]').forEach(el => {
      el.addEventListener('click', () => this.navigate(el.dataset.goScreen));
    });

    this.container.querySelector('#hubHomeSearch')?.addEventListener('input', (e) => {
      this.homeSearch = e.target.value;
      clearTimeout(this._ht);
      this._ht = setTimeout(() => {
        this.render();
        const inp = this.container.querySelector('#hubHomeSearch');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }, 140);
    });

    this.container.querySelector('#btnHomeVoiceSearch')?.addEventListener('click', () => {
      startVoiceRecognition((transcript) => {
        this.homeSearch = transcript;
        this.render();
      }, (msg, kind) => this.app.toast(msg, kind));
    });

    this.container.querySelectorAll('[data-search-pick]').forEach(el => {
      el.addEventListener('click', () => {
        const [kind, id] = el.dataset.searchPick.split('|');
        if (kind === 'screen') {
          const serviceKey = { svc_carpool_hub: 'carpool', svc_cab_hub: 'cab', svc_bus_hub: 'bus', svc_train_hub: 'train', svc_heli_hub: 'helicopter', svc_hotel_hub: 'hotel' }[id];
          if (serviceKey) { this.travelService = serviceKey; this.showTravelOptions = true; }
          this.navigate(id);
          return;
        }
        if (kind === 'hospital') { this.selectedHospitalId = id; this.screen = 'medical_detail'; }
        else if (kind === 'college') { this.selectedCollegeId = id; this.screen = 'student_detail'; }
        else if (kind === 'property') { this.selectedPropertyId = id; this.screen = 'property_detail'; }
        else if (kind === 'rental') { this.selectedRentalId = id; this.screen = 'rental_detail'; }
        else if (kind === 'food') { this.selectedFoodId = id; this.screen = 'food_detail'; }
        else { this.selectedPlaceId = id; this.screen = 'place_detail'; }
        this.syncMapOverlay(); this.render(); this.scrollTopSmooth();
      });
    });

    this.container.querySelectorAll('[data-home-svc]').forEach(b => b.addEventListener('click', () => {
      const svcMap = {
        carpool: 'svc_carpool_hub',
        cab: 'svc_cab_hub',
        bus: 'svc_bus_hub',
        train: 'svc_train_hub',
        helicopter: 'svc_heli_hub',
        hotel: 'svc_hotel_hub'
      };
      this.travelService = b.dataset.homeSvc;
      this.showTravelOptions = true;
      this.navigate(svcMap[b.dataset.homeSvc] || 'travel');
      if (b.dataset.homeSvc === 'hotel') {
        setTimeout(() => { this.container.querySelector('#inpLiveHotelSearch')?.focus(); }, 60);
      }
    }));

    this.container.querySelector('#btnQuickBookCab')?.addEventListener('click', () => this.app.setMode('rider'));
    this.container.querySelector('#btnBookAmbulance')?.addEventListener('click', () => {
      this.app.toast('🚑 Dialing 108 Ambulance & opening emergency hospital cab booking!', 'warn');
      this.app.riderCtrl.dropoff = { nodeId: 'n_hospital', x: 455, y: 410, name: 'Max Super Speciality Hospital (Emergency)', area: 'Mussoorie Rd' };
      this.app.setMode('rider'); this.app.riderCtrl.refreshEstimate();
    });

    // Medical clickable cards & detail
    this.container.querySelectorAll('[data-med-filter]').forEach(b => b.addEventListener('click', () => { this.medFilter = b.dataset.medFilter; this.render(); }));
    const openMedPage = (id) => { this.selectedHospitalId = id; this.screen = 'medical_detail'; this.syncMapOverlay(); this.render(); this.scrollTopSmooth(); };
    this.container.querySelectorAll('[data-med-detail]').forEach(b => b.addEventListener('click', () => openMedPage(b.dataset.medDetail)));
    this.container.querySelectorAll('[data-med-detail-btn]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); openMedPage(b.dataset.medDetailBtn); }));
    this.container.querySelectorAll('[data-med-tab]').forEach(b => b.addEventListener('click', () => { this.medDetailTab = b.dataset.medTab; this.render(); }));
    this.container.querySelectorAll('[data-call-num]').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const [num, name] = b.dataset.callNum.split('|');
      this.app.toast(`📞 Calling ${name} (${num})... Connected (Local Simulation)`);
    }));

    const curHosp = (this.app.state.hospitals || []).find(x => x.id === this.selectedHospitalId);
    this.container.querySelectorAll('[data-book-hstay]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [optionId, name, price] = btn.dataset.bookHstay.split('|');
        this.checkoutItem = { optionId, serviceType: 'hotel', title: name, routeSummary: `Patient / Attendant Stay near ${curHosp?.name || 'Hospital'}`, unitPrice: Number(price) };
        this.screen = 'checkout';
        this.render();
        this.scrollTopSmooth();
      });
    });
    this.container.querySelector('#btnHospCab')?.addEventListener('click', () => {
      if (!curHosp) return;
      const node = this.app.state.map.nodes[curHosp.nodeId];
      if (node) this.app.riderCtrl.dropoff = { nodeId: node.id, x: node.x, y: node.y, name: curHosp.name, area: curHosp.area };
      this.app.setMode('rider'); this.app.riderCtrl.refreshEstimate();
    });
    this.container.querySelector('#btnHospMaps')?.addEventListener('click', () => {
      if (curHosp) window.open(`https://www.google.com/maps/search/?api=1&query=${curHosp.mapsQuery}`, '_blank');
    });

    // Student clickable cards & detail
    this.container.querySelectorAll('[data-col-filter]').forEach(b => b.addEventListener('click', () => { this.colFilter = b.dataset.colFilter; this.render(); }));
    const openColPage = (id) => { this.selectedCollegeId = id; this.screen = 'student_detail'; this.syncMapOverlay(); this.render(); this.scrollTopSmooth(); };
    this.container.querySelectorAll('[data-col-detail]').forEach(b => b.addEventListener('click', () => openColPage(b.dataset.colDetail)));
    this.container.querySelectorAll('[data-col-detail-btn]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); openColPage(b.dataset.colDetailBtn); }));
    this.container.querySelectorAll('[data-col-loc]').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const col = (this.app.state.colleges || []).find(x => x.id === b.dataset.colLoc);
      if (!col) return;
      const node = this.app.state.map?.nodes?.[col.nodeId];
      if (node) this.app.riderCtrl.dropoff = { nodeId: node.id, x: node.x, y: node.y, name: col.name, area: col.campus };
      this.app.setMode('rider');
      this.app.riderCtrl.refreshEstimate();
      this.app.toast(`📍 Showing ${col.name} (${col.campus}) on Dehradun Map!`);
    }));

    const curCol = (this.app.state.colleges || []).find(x => x.id === this.selectedCollegeId);
    this.container.querySelectorAll('[data-book-pg]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [optionId, name, price] = btn.dataset.bookPg.split('|');
        this.checkoutItem = { optionId, serviceType: 'hotel', title: name, routeSummary: `PG / Hostel near ${curCol?.name || 'College'}`, unitPrice: Number(price) };
        this.screen = 'checkout'; this.render(); this.scrollTopSmooth();
      });
    });
    this.container.querySelector('#btnColRide')?.addEventListener('click', () => {
      if (!curCol) return;
      const node = this.app.state.map.nodes[curCol.nodeId];
      if (node) { this.app.riderCtrl.dropoff = { nodeId: node.id, x: node.x, y: node.y, name: curCol.name, area: curCol.campus }; this.app.riderCtrl.selectedVehicle = 'bike'; }
      this.app.setMode('rider'); this.app.riderCtrl.refreshEstimate();
    });

    // Explore clickable Places, Hubs & Itineraries
    this.container.querySelectorAll('[data-exp-tab]').forEach(b => b.addEventListener('click', () => { this.exploreTab = b.dataset.expTab; this.render(); }));
    this.container.querySelector('#btnViewSavedFilter')?.addEventListener('click', () => {
      this.exploreTab = 'city';
      this.exploreMood = this.exploreMood === 'saved' ? 'all' : 'saved';
      this.render();
    });
    this.container.querySelector('#expHubSearch')?.addEventListener('input', (e) => {
      this.exploreSearch = e.target.value;
      clearTimeout(this._et);
      this._et = setTimeout(() => {
        this.render();
        const inp = this.container.querySelector('#expHubSearch');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }, 140);
    });
    this.container.querySelectorAll('[data-exp-mood]').forEach(b => b.addEventListener('click', () => { this.exploreMood = b.dataset.expMood; this.render(); }));
    this.container.querySelectorAll('[data-save-place]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); this.toggleSavePlace(b.dataset.savePlace); }));
    this.container.querySelectorAll('[data-trip-mode]').forEach(b => b.addEventListener('click', () => { this.tripMode = b.dataset.tripMode; this.render(); }));

    this.container.querySelectorAll('[data-open-iti]').forEach(card => card.addEventListener('click', () => {
      this.selectedItineraryId = card.dataset.openIti;
      this.screen = 'itinerary_detail';
      this.render();
      this.scrollTopSmooth();
    }));
    const curIti = (this.app.state.itineraries || []).find(x => x.id === this.selectedItineraryId);
    this.container.querySelector('#btnBookItiCab')?.addEventListener('click', () => {
      if (!curIti) return;
      const nodes = this.app.state.map?.nodes || {};
      const pk = nodes[curIti.pickupNodeId], dp = nodes[curIti.dropoffNodeId];
      if (pk) this.app.riderCtrl.pickup = { nodeId: pk.id, x: pk.x, y: pk.y, name: pk.name, area: pk.area };
      if (dp) this.app.riderCtrl.dropoff = { nodeId: dp.id, x: dp.x, y: dp.y, name: `${curIti.title} Tour`, area: curIti.corridor };
      this.app.setMode('rider');
      this.app.riderCtrl.refreshEstimate();
      this.app.toast(`🚕 Full Tour "${curIti.title}" loaded in Cab Booking!`);
    });

    this.container.querySelector('#btnToggleAllPlaces')?.addEventListener('click', () => { this.showAllCityPlaces = !this.showAllCityPlaces; this.render(); });
    this.container.querySelector('#btnExpFullDirectory')?.addEventListener('click', () => this.app.setMode('explore'));

    const openPlacePage = (placeId) => { this.selectedPlaceId = placeId; this.screen = 'place_detail'; this.syncMapOverlay(); this.render(); this.scrollTopSmooth(); };
    this.container.querySelectorAll('[data-open-place]').forEach(card => card.addEventListener('click', () => openPlacePage(card.dataset.openPlace)));
    this.container.querySelectorAll('[data-exp-guide]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); openPlacePage(b.dataset.expGuide); }));
    this.container.querySelectorAll('[data-exp-cab]').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const p = (this.app.state.places || []).find(x => x.id === b.dataset.expCab);
      if (p) this.app.exploreCtrl.bookCabToPlace(p);
    }));

    const openHubPage = (hubId) => { this.selectedHubId = hubId; this.exploreTab = 'hubs'; this.screen = 'hub_detail'; this.render(); this.scrollTopSmooth(); };
    this.container.querySelectorAll('[data-open-hub]').forEach(card => card.addEventListener('click', () => openHubPage(card.dataset.openHub)));
    this.container.querySelectorAll('[data-plan-hub]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); openHubPage(b.dataset.planHub); }));

    const curPlace = (this.app.state.places || []).find(x => x.id === this.selectedPlaceId);
    this.container.querySelector('#btnPlaceCab')?.addEventListener('click', () => {
      if (!curPlace) return;
      this.app.exploreCtrl.bookCabToPlace(curPlace);
      if (this.tripMode === 'roundtrip') this.app.toast(`🔄 Round-Trip Sightseeing (~₹${curPlace.roundTripFare || 500}) selected for ${curPlace.name}!`);
    });
    this.container.querySelector('#btnPlaceCarpool')?.addEventListener('click', () => {
      if (!curPlace) return;
      this.app.carpoolCtrl.subTab = 'search'; this.app.carpoolCtrl.searchTo = curPlace.name.split(' ')[0]; this.app.setMode('carpool');
    });
    this.container.querySelector('#btnPlaceStay')?.addEventListener('click', () => {
      if (!curPlace) return;
      this.travelService = 'hotel'; this.travelPickup = 'Dehradun Junction'; this.travelDrop = curPlace.name; this.showTravelOptions = true; this.screen = 'travel'; this.render();
    });
    this.container.querySelector('#btnPlaceMap')?.addEventListener('click', () => {
      if (!curPlace) return;
      this.app.exploreCtrl.selectedPlaceId = curPlace.id; this.app.setMode('explore');
    });
    this.container.querySelectorAll('[data-place-nav]').forEach(b => b.addEventListener('click', () => openPlacePage(b.dataset.placeNav)));

    const curHub = (this.app.state.connectedHubs || []).find(x => x.id === this.selectedHubId);
    this.container.querySelector('#btnHubPrimaryPlan')?.addEventListener('click', () => {
      if (!curHub) return;
      if (curHub.isCharDham) { this.travelService = 'helicopter'; this.travelPickup = 'Sahastradhara Heliport, Dehradun'; this.travelDrop = 'Kedarnath / Badrinath Dham'; this.screen = 'travel'; this.render(); }
      else { this.app.carpoolCtrl.subTab = 'search'; this.app.carpoolCtrl.searchTo = curHub.name; this.app.setMode('carpool'); this.app.toast(`🏔️ Showing carpools & routes for ${curHub.name}!`); }
    });
    this.container.querySelector('#btnHubCarpool')?.addEventListener('click', () => { if (curHub) { this.app.carpoolCtrl.subTab = 'search'; this.app.carpoolCtrl.searchTo = curHub.name; this.app.setMode('carpool'); } });
    this.container.querySelector('#btnHubCab')?.addEventListener('click', () => {
      if (!curHub) return;
      const node = this.app.state.map?.nodes?.[curHub.nodeId];
      if (node) this.app.riderCtrl.dropoff = { nodeId: node.id, x: node.x, y: node.y, name: curHub.targetDrop || curHub.name, area: curHub.distance || 'Uttarakhand Hub' };
      this.app.setMode('rider'); this.app.riderCtrl.refreshEstimate();
    });
    this.container.querySelector('#btnHubBus')?.addEventListener('click', () => {
      if (!curHub) return;
      this.travelService = curHub.id === 'hub_haridwar' ? 'train' : 'bus';
      this.travelPickup = 'Dehradun Junction / ISBT'; this.travelDrop = curHub.name; this.showTravelOptions = true; this.screen = 'travel'; this.render();
    });
    this.container.querySelector('#btnHubHotel')?.addEventListener('click', () => {
      if (!curHub) return;
      this.travelService = 'hotel'; this.travelPickup = 'Dehradun Junction'; this.travelDrop = curHub.name; this.showTravelOptions = true; this.screen = 'travel'; this.render();
    });
    this.container.querySelector('#btnCheckHeli')?.addEventListener('click', () => {
      this.travelService = 'helicopter'; this.travelPickup = 'Sahastradhara Heliport, Dehradun'; this.travelDrop = 'Kedarnath / Char Dham'; this.screen = 'travel'; this.render();
    });

    // Property Hub, Detail & Post Page
    this.container.querySelectorAll('[data-prop-listing]').forEach(b => b.addEventListener('click', () => { this.propListingFilter = b.dataset.propListing; this.render(); }));
    this.container.querySelectorAll('[data-prop-type]').forEach(b => b.addEventListener('click', () => { this.propTypeFilter = b.dataset.propType; this.render(); }));
    this.container.querySelector('#propHubSearch')?.addEventListener('input', (e) => {
      this.propSearch = e.target.value;
      clearTimeout(this._pt);
      this._pt = setTimeout(() => {
        this.render();
        const inp = this.container.querySelector('#propHubSearch');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }, 140);
    });
    const openPropPage = (propId) => { this.selectedPropertyId = propId; this.screen = 'property_detail'; this.render(); this.scrollTopSmooth(); };
    this.container.querySelectorAll('[data-open-prop]').forEach(c => c.addEventListener('click', () => openPropPage(c.dataset.openProp)));
    this.container.querySelectorAll('[data-open-prop-btn]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); openPropPage(b.dataset.openPropBtn); }));
    this.container.querySelectorAll('[data-prop-visit-quick]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); openPropPage(b.dataset.propVisitQuick); }));

    this.container.querySelector('#postPropPageForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = this.app.getCurrentUser();
      try {
        const res = await API.createProperty({
          userId: user?.id,
          listingType: document.getElementById('ppListing').value,
          propertyType: document.getElementById('ppType').value,
          title: document.getElementById('ppTitle').value,
          area: document.getElementById('ppArea').value,
          price: Number(document.getElementById('ppPrice').value),
          areaSize: document.getElementById('ppSize').value,
          nodeId: document.getElementById('ppNode').value,
          spec: document.getElementById('ppSpec').value
        });
        playChime('success');
        this.selectedPropertyId = res.property.id;
        this.screen = 'property_detail';
        this.render();
        this.app.toast('🏢 Property listed live in Dehradun Property Hub!');
      } catch (err) { this.app.toast(err.message, 'error'); }
    });

    const curProp = (this.app.state.properties || []).find(x => x.id === this.selectedPropertyId);
    this.container.querySelector('#btnSchedulePropVisit')?.addEventListener('click', async () => {
      if (!curProp) return;
      const user = this.app.getCurrentUser();
      try {
        await API.inquireProperty(curProp.id, {
          userId: user?.id,
          visitDate: this.container.querySelector('#pvDate')?.value,
          visitTime: this.container.querySelector('#pvTime')?.value,
          note: this.container.querySelector('#pvNote')?.value
        });
        playChime('success');
        this.app.toast(`✅ Site Visit booked for ${curProp.title}! Saved in My Bookings.`);
      } catch (err) { this.app.toast(err.message, 'error'); }
    });
    this.container.querySelector('#btnPropCab')?.addEventListener('click', () => {
      if (!curProp) return;
      const node = this.app.state.map?.nodes?.[curProp.nodeId];
      if (node) this.app.riderCtrl.dropoff = { nodeId: node.id, x: node.x, y: node.y, name: curProp.title, area: curProp.area };
      this.app.setMode('rider'); this.app.riderCtrl.refreshEstimate();
    });

    // Travel Hub & Travel Detail Page
    this.container.querySelectorAll('[data-svc-type]').forEach(b => b.addEventListener('click', () => {
      this.travelService = b.dataset.svcType;
      this.showTravelOptions = true;
      this.render();
      if (b.dataset.svcType === 'hotel') {
        setTimeout(() => { this.container.querySelector('#inpTravelHotelQ')?.focus(); }, 60);
      }
    }));
    this.container.querySelector('#frmTravelHotelQuickSearch')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = this.container.querySelector('#inpTravelHotelQ')?.value?.trim() || 'Dehradun';
      const checkin = this.travelDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const checkout = this.bdQuery?.checkout && this.bdQuery.checkout > checkin
        ? this.bdQuery.checkout
        : new Date(new Date(checkin).getTime() + 86400000).toISOString().slice(0, 10);
      try {
        this.bdQuery = { q, city: 'dehradun', adults: this.travelSeats || 2, rooms: 1, checkin, checkout };
        const qs = new URLSearchParams({ q, city: 'dehradun', adults: String(this.travelSeats || 2), rooms: '1', checkin, checkout });
        this.bdHotelRes = await API.searchBookingHotels(qs.toString());
        this.navigate('svc_hotel_hub');
        setTimeout(() => { this.container.querySelector('#inpLiveHotelSearch')?.focus(); }, 60);
      } catch (err) { this.app.toast(err.message, 'error'); }
    });
    const syncTravelInputs = () => {
      const pk = this.container.querySelector('#trvPickup'); if (!pk) return;
      this.travelPickup = pk.value;
      this.travelDrop = this.container.querySelector('#trvDrop').value;
      this.travelDate = this.container.querySelector('#trvDate').value;
      this.travelTime = this.container.querySelector('#trvTime').value;
      this.travelSeats = Number(this.container.querySelector('#trvSeats').value);
    };
    this.container.querySelectorAll('[data-trv-route-preset]').forEach(btn => btn.addEventListener('click', () => {
      const [pk, dr] = btn.dataset.trvRoutePreset.split('|');
      this.travelPickup = pk;
      this.travelDrop = dr;
      if (dr.includes('Kedarnath')) this.travelService = 'helicopter';
      this.showTravelOptions = true;
      this.render();
    }));
    this.container.querySelector('#btnShowTravelOpts')?.addEventListener('click', () => { syncTravelInputs(); this.showTravelOptions = true; this.render(); });
    this.container.querySelector('#btnOpenFullCarpool')?.addEventListener('click', () => this.app.setMode('carpool'));
    this.container.querySelector('#btnLaunchLiveCab')?.addEventListener('click', () => this.app.setMode('rider'));
    this.container.querySelector('#btnLaunchLiveCabCard')?.addEventListener('click', (e) => {
      if (e.target.closest('[data-go-screen]')) return;
      this.app.setMode('rider');
    });
    this.container.querySelectorAll('[data-open-cp-book]').forEach(b => b.addEventListener('click', () => { this.app.setMode('carpool'); this.app.carpoolCtrl.openCarpoolDetailModal(b.dataset.openCpBook); }));
    this.container.querySelectorAll('[data-open-travel-opt]').forEach(el => el.addEventListener('click', (e) => {
      e.stopPropagation();
      syncTravelInputs();
      const [svc, id] = el.dataset.openTravelOpt.split('|');
      this.selectedTravelOpt = { svc, id };
      this.screen = 'travel_detail';
      this.render();
      this.scrollTopSmooth();
    }));
    this.container.querySelector('#tdDate')?.addEventListener('change', (e) => { this.travelDate = e.target.value; });
    this.container.querySelector('#tdSeats')?.addEventListener('change', (e) => { this.travelSeats = Number(e.target.value); this.render(); });
    this.container.querySelector('#btnProceedCheckoutFromDetail')?.addEventListener('click', () => {
      const sel = this.selectedTravelOpt;
      const opt = sel && ((this.app.state.travelCatalog || {})[sel.svc] || []).find(x => x.id === sel.id);
      if (!opt) return;
      this.checkoutItem = { optionId: opt.id, serviceType: sel.svc, title: opt.operator, routeSummary: `${opt.route} (${opt.dep} • ${opt.type})`, unitPrice: opt.price };
      this.screen = 'checkout'; this.render(); this.scrollTopSmooth();
    });

    // Checkout & My Bookings & Separate Ticket/Invoice Pages
    this.container.querySelectorAll('input[name="chkPay"]').forEach(r => r.addEventListener('change', () => { this.checkoutPay = r.value; this.render(); }));
    this.container.querySelector('#btnApplyCheckoutPromo')?.addEventListener('click', () => {
      this.checkoutPromo = this.container.querySelector('#inpCheckoutPromo')?.value?.trim().toUpperCase() || '';
      this.render();
    });
    this.container.querySelectorAll('[data-pick-chk-promo]').forEach(btn => btn.addEventListener('click', () => {
      this.checkoutPromo = btn.dataset.pickChkPromo;
      this.render();
    }));
    this.container.querySelector('#btnPayConfirmBooking')?.addEventListener('click', async () => {
      const user = this.app.getCurrentUser();
      if (!user) {
        this.app.toast('Booking confirm karne ke liye pehle Sign In karein.', 'error');
        document.getElementById('btnOpenAuth')?.click();
        return;
      }
      try {
        if (['upi', 'card'].includes(this.checkoutPay)) {
          await API.createPaymentIntent({
            userId: user.id,
            amount: this.checkoutItem.unitPrice * this.travelSeats,
            method: this.checkoutPay,
            purpose: 'travel_checkout',
            idempotencyKey: `chk_${user.id}_${this.checkoutItem.optionId}_${this.travelDate}_${this.travelSeats}`
          });
        }
        const res = await API.createTravelBooking({
          userId: user.id, optionId: this.checkoutItem.optionId, serviceType: this.checkoutItem.serviceType, title: this.checkoutItem.title,
          routeSummary: this.checkoutItem.routeSummary, pickup: this.travelPickup || 'Dehradun Junction',
          dropoff: this.travelDrop || this.checkoutItem.routeSummary, travelDate: this.travelDate,
          travelTime: this.travelTime, quantity: this.travelSeats, paymentMethod: this.checkoutPay,
          promoCode: this.checkoutPromo || undefined,
          fulfillmentMode: this.checkoutItem.fulfillmentMode || undefined,
          manifest: this.checkoutItem.manifest || undefined
        });
        playChime('success');
        this.checkoutPromo = '';
        this.lastConfirmedBooking = res.booking; this.screen = 'success'; this.render(); this.scrollTopSmooth();
      } catch (err) { this.app.toast(err.message, 'error'); }
    });
    this.container.querySelectorAll('[data-bookings-filter]').forEach(btn => btn.addEventListener('click', () => {
      this.bookingsFilter = btn.dataset.bookingsFilter;
      this.render();
    }));
    this.container.querySelectorAll('[data-open-cp-seat]').forEach(btn => btn.addEventListener('click', () => {
      this.app.carpoolCtrl.selectedCarpoolId = btn.dataset.openCpSeat;
      this.app.carpoolCtrl.subTab = 'cp_detail';
      this.app.setMode('carpool');
    }));
    this.container.querySelectorAll('[data-cancel-cp-seat]').forEach(btn => btn.addEventListener('click', async () => {
      const user = this.app.getCurrentUser();
      try {
        await API.carpoolAction(btn.dataset.cancelCpSeat, 'cancel-booking', { userId: user?.id });
        await this.app.refreshBootstrap();
        this.render();
        this.app.toast('Carpool seat cancelled & wallet refunded.');
      } catch (err) { this.app.toast(err.message, 'error'); }
    }));

    this.container.querySelectorAll('[data-open-booking]').forEach(b => b.addEventListener('click', () => {
      this.selectedBookingId = b.dataset.openBooking; this.screen = 'booking_detail'; this.render(); this.scrollTopSmooth();
    }));
    this.container.querySelectorAll('[data-open-ride]').forEach(b => b.addEventListener('click', () => {
      this.selectedRideId = b.dataset.openRide; this.screen = 'ride_detail'; this.render(); this.scrollTopSmooth();
    }));
    this.container.querySelectorAll('[data-cancel-tbk]').forEach(b => b.addEventListener('click', async () => {
      try { await API.cancelTravelBooking(b.dataset.cancelTbk); this.app.toast('Booking cancelled & wallet refunded.'); this.screen = 'my_bookings'; this.render(); }
      catch (err) { this.app.toast(err.message, 'error'); }
    }));
    this.container.querySelector('#btnBkToCab')?.addEventListener('click', () => this.app.setMode('rider'));
    this.container.querySelector('#btnBkToCarpool')?.addEventListener('click', () => this.app.setMode('carpool'));
    this.container.querySelector('#btnRideDetailPrint')?.addEventListener('click', () => {
      const r = (this.app.state.rides || []).find(x => x.id === this.selectedRideId);
      if (r) this.app.openReceiptModal(r);
    });
    this.container.querySelector('#btnRideDetailRebook')?.addEventListener('click', () => {
      const r = (this.app.state.rides || []).find(x => x.id === this.selectedRideId);
      if (!r) return;
      this.app.riderCtrl.pickup = r.pickup; this.app.riderCtrl.dropoff = r.dropoff;
      this.app.riderCtrl.stop = r.stop; this.app.riderCtrl.showStopField = Boolean(r.stop);
      this.app.setMode('rider'); this.app.riderCtrl.refreshEstimate();
    });
    this.container.querySelector('#btnDlBookingHtml')?.addEventListener('click', () => {
      const b = (this.app.state.travelBookings || []).find(x => x.id === this.selectedBookingId);
      if (!b) return;
      downloadReceiptHtml(b.title, [
        ['PNR', b.pnr], ['Service', b.title], ['Route', b.routeSummary],
        ['Schedule', `${b.travelDate} ${b.travelTime}`], ['Boarding PIN', b.boardingCode],
        ['Quantity', `${b.quantity} × ₹${b.unitPrice}`], ['Total Paid', `₹${b.totalAmount}`, 'tot']
      ], b.pnr);
    });
    this.container.querySelector('#btnDlRideHtml')?.addEventListener('click', () => {
      const r = (this.app.state.rides || []).find(x => x.id === this.selectedRideId);
      if (!r) return;
      const fb = r.fareBreakdown || {};
      downloadReceiptHtml('Cab GST Invoice', [
        ['Ride ID', r.id], ['Route', `${r.pickup.name} → ${r.dropoff.name}`],
        ['Vehicle', r.vehicleType.toUpperCase()], ['Distance', `${r.distanceKm} km`],
        ['Base + Distance', `₹${(fb.baseFare || 0) + (fb.distanceFare || 0)}`],
        ['GST (5%)', `₹${fb.taxes || 0}`], ['Total Paid', `₹${(r.finalFare || 0) + (r.tip || 0)}`, 'tot']
      ], r.id);
    });
    this.container.querySelector('#btnSosOpenAmbulance')?.addEventListener('click', () => { this.app.setMode('rider'); this.app.toast('🚑 Select pickup & book urgent cab, or call 108.', 'warn'); });
    bindCityHubEvents(this);
    bindMedicalCareEvents(this);
    bindMedicalCare2Events(this);
    bindStudentHubEvents(this);
    bindExplorePropertyEvents(this);
    bindTravelPlusEvents(this);
    bindTravelPlus2Events(this);
    bindAccountSupportEvents(this);
    bindCityExtrasEvents(this);
    bindQuickServiceEvents(this);
    bindPartnerHubEvents(this);
  }
}
