/* Glideline Transit - shared frontend data/store (no backend) */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    search: 'glideline_search',
    selectedTrip: 'glideline_selected_trip',
    bookingDraft: 'glideline_booking_draft',
    bookings: 'glideline_bookings',
    user: 'glideline_user',
    session: 'glideline_session',
    users: 'glideline_users'
  };

  const LOCATIONS = [
    'Lagos','Abuja','Port Harcourt','Enugu','Kano','Kaduna','Calabar','Ibadan',
    'Benin City','Onitsha','Owerri','Uyo','Abeokuta','Ilorin','Jos','Lokoja',
    'Warri','Asaba','Akure','Osogbo','Aba','Umuahia','Makurdi','Minna','Sokoto','Maiduguri',
    'Katsina','Zaria','Gombe','Bauchi','Awka','Lafia','Yenagoa'
  ];

  const ROUTES = [
    { id:'RTE001', from:'Lagos', to:'Abuja', duration:'10h 30m', durationMins:630, price:15000, image:'lagos-abuja.png', availability:'In Stock', popular:true },
    { id:'RTE002', from:'Abuja', to:'Lagos', duration:'10h 30m', durationMins:630, price:15000, image:'abuja-kaduna.png', availability:'In Stock', popular:true },
    { id:'RTE003', from:'Lagos', to:'Port Harcourt', duration:'8h 15m', durationMins:495, price:20000, image:'lagos-port_harcourt.png', availability:'In Stock', popular:true },
    { id:'RTE004', from:'Lagos', to:'Enugu', duration:'9h 00m', durationMins:540, price:18000, image:'lagos-enugu.png', availability:'In Stock', popular:true },
    { id:'RTE005', from:'Lagos', to:'Calabar', duration:'11h 00m', durationMins:660, price:22000, image:'lagos-calabar.png', availability:'In Stock', popular:true },
    { id:'RTE006', from:'Abuja', to:'Kaduna', duration:'2h 30m', durationMins:150, price:8000, image:'abuja-kaduna.png', availability:'In Stock', popular:true },
    { id:'RTE007', from:'Kaduna', to:'Kano', duration:'3h 00m', durationMins:180, price:7500, image:'kaduna-kano.png', availability:'In Stock', popular:true },
    { id:'RTE008', from:'Kano', to:'Katsina', duration:'2h 45m', durationMins:165, price:6500, image:'kano-katsina.png', availability:'Limited', popular:true },
    { id:'RTE009', from:'Lagos', to:'Ibadan', duration:'2h 00m', durationMins:120, price:5000, image:'lagos-abuja.png', availability:'In Stock', popular:false },
    { id:'RTE010', from:'Abuja', to:'Port Harcourt', duration:'9h 30m', durationMins:570, price:21000, image:'lagos-port_harcourt.png', availability:'In Stock', popular:false }
  ];

  const BUS_OPERATORS = [
    { id:'OP1', name:'ABC Transport', rating:4.6, reviews:'2.5k reviews', busType:'Express', vehicle:'Toyota Hiace', reg:'LAG-452-AB', amenities:['AC','Wifi','USB Charging'] },
    { id:'OP2', name:'Peace Mass Transit', rating:4.6, reviews:'1.5k reviews', busType:'Express', vehicle:'Toyota Coaster', reg:'ENU-118-PM', amenities:['AC','USB Charging'] },
    { id:'OP3', name:'God Is Good Motors', rating:4.7, reviews:'1.2k reviews', busType:'Luxury', vehicle:'Mercedes Sprinter', reg:'ABJ-903-GG', amenities:['AC','Wifi','USB Charging','Snacks'] },
    { id:'OP4', name:'Chisco Transport', rating:4.5, reviews:'980 reviews', busType:'VIP', vehicle:'Volvo Coach', reg:'PHC-221-CT', amenities:['AC','Wifi','USB Charging','Legroom'] }
  ];

  function safeParse(raw, fallback){ try { return raw ? JSON.parse(raw) : fallback; } catch(e){ return fallback; } }
  function load(key, fallback){ return safeParse(localStorage.getItem(key), fallback); }
  function save(key, value){ localStorage.setItem(key, JSON.stringify(value)); }
  function remove(key){ localStorage.removeItem(key); }
  function sessionLoad(key, fallback){ return safeParse(sessionStorage.getItem(key), fallback); }
  function sessionSave(key, value){ sessionStorage.setItem(key, JSON.stringify(value)); }

  function uid(prefix){ return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8); }

  function nextTripId(){
    const bookings = load(STORAGE_KEYS.bookings, []);
    let max = 124;
    bookings.forEach(function(b){
      const m = String(b.tripId || '').match(/(\d+)/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    const n = max + 1;
    return 'TRP ' + String(n).padStart(6,'0');
  }

  function nextBookingRef(){
    return 'GL-' + Date.now().toString().slice(-8) + '-' + Math.floor(100 + Math.random()*900);
  }

  function formatNaira(amount){
    const n = Number(amount) || 0;
    return '\u20A6' + n.toLocaleString('en-NG');
  }

  function formatDateLong(value){
    if (!value) return '';
    const d = new Date(value + 'T00:00:00');
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString('en-GB', { weekday:'short', day:'2-digit', month:'short', year:'numeric' });
  }

  function formatDateShort(value){
    if (!value) return '';
    const d = new Date(value + 'T00:00:00');
    if (isNaN(d.getTime())) return value;
    return d.toLocaleDateString('en-GB', { weekday:'short', day:'2-digit', month:'short' });
  }

  function todayISO(){
    const d = new Date(); d.setHours(0,0,0,0);
    const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'), day=String(d.getDate()).padStart(2,'0');
    return y + '-' + m + '-' + day;
  }

  function getRouteById(id){ return ROUTES.find(function(r){ return r.id === id; }) || null; }
  function getRouteByLocations(from,to){
    return ROUTES.find(function(r){
      return r.from.toLowerCase() === String(from||'').toLowerCase() && r.to.toLowerCase() === String(to||'').toLowerCase();
    }) || null;
  }
  function getPopularRoutes(){ return ROUTES.filter(function(r){ return r.popular; }); }
  function getLocations(){ return LOCATIONS.slice().sort(); }

  function toMins(timeStr){
    const m = String(timeStr).trim().match(/(\d+):(\d+)\s*(AM|PM)/i);
    if(!m) return 0;
    let h = parseInt(m[1],10)%12;
    const min = parseInt(m[2],10);
    if (m[3].toUpperCase() === 'PM') h += 12;
    return h*60+min;
  }
  function fromMins(total){
    total = ((total%(24*60)) + (24*60))%(24*60);
    let h = Math.floor(total/60);
    const m = total%60;
    const ap = h >= 12 ? 'PM':'AM';
    h = h%12; if (h===0) h=12;
    return h + ':' + String(m).padStart(2,'0') + ' ' + ap;
  }

  function getTripsForRoute(route, date, passengers){
    const baseTimes = [
      { dep:'07:00 AM', arrOffset: route.durationMins, busIndex:0, priceAdj:0, seats:18 },
      { dep:'08:00 AM', arrOffset: route.durationMins, busIndex:1, priceAdj:1000, seats:12 },
      { dep:'09:00 AM', arrOffset: route.durationMins, busIndex:2, priceAdj:2000, seats:9 },
      { dep:'02:00 PM', arrOffset: route.durationMins, busIndex:3, priceAdj:3000, seats:7 }
    ];
    return baseTimes.map(function(t, i){
      const op = BUS_OPERATORS[t.busIndex % BUS_OPERATORS.length];
      const depMins = toMins(t.dep);
      const arrMins = (depMins + t.arrOffset) % (24*60);
      return {
        tripKey: route.id + '-' + (date || todayISO()) + '-' + i,
        routeId: route.id,
        operatorId: op.id,
        operator: op.name,
        rating: op.rating,
        reviews: op.reviews,
        busType: op.busType,
        vehicle: op.vehicle,
        reg: op.reg,
        amenities: op.amenities.slice(),
        from: route.from,
        to: route.to,
        date: date || todayISO(),
        passengers: passengers || 1,
        departureTime: t.dep,
        arrivalTime: fromMins(arrMins),
        duration: route.duration,
        durationMins: route.durationMins,
        price: route.price + t.priceAdj,
        seatsAvailable: t.seats,
        image: 'passenger_bus.png',
        status: 'Scheduled'
      };
    });
  }

  function getSearch(){ return load(STORAGE_KEYS.search, null); }
  function setSearch(data){ save(STORAGE_KEYS.search, data); }
  function getSelectedTrip(){ return sessionLoad(STORAGE_KEYS.selectedTrip, null); }
  function setSelectedTrip(data){ sessionSave(STORAGE_KEYS.selectedTrip, data); }
  function getBookingDraft(){ return sessionLoad(STORAGE_KEYS.bookingDraft, null); }
  function setBookingDraft(data){ sessionSave(STORAGE_KEYS.bookingDraft, data); }
  function clearBookingDraft(){ sessionStorage.removeItem(STORAGE_KEYS.bookingDraft); sessionStorage.removeItem(STORAGE_KEYS.selectedTrip); }

  function getBookings(){ return load(STORAGE_KEYS.bookings, []); }
  function saveBooking(booking){
    const bookings = getBookings();
    bookings.unshift(booking);
    save(STORAGE_KEYS.bookings, bookings);
    return booking;
  }
  function updateBooking(tripId, patch){
    const bookings = getBookings();
    const idx = bookings.findIndex(function(b){ return b.tripId === tripId; });
    if (idx === -1) return null;
    bookings[idx] = Object.assign({}, bookings[idx], patch);
    save(STORAGE_KEYS.bookings, bookings);
    return bookings[idx];
  }
  function getBookingByTripId(tripId){
    return getBookings().find(function(b){ return b.tripId === tripId; }) || null;
  }

  function getSession(){ return load(STORAGE_KEYS.session, null); }
  function setSession(session){ save(STORAGE_KEYS.session, session); }
  function clearSession(){ remove(STORAGE_KEYS.session); }
  function getUsers(){ return load(STORAGE_KEYS.users, []); }
  function saveUser(user){ const users=getUsers(); users.push(user); save(STORAGE_KEYS.users, users); }
  function findUserByEmail(email){ return getUsers().find(function(u){ return (u.email||'').toLowerCase() === String(email||'').toLowerCase(); }) || null; }

  function getQuery(){ return Object.fromEntries(new URLSearchParams(window.location.search).entries()); }
  function setText(id, value){ const el=document.getElementById(id); if(el) el.textContent=value; }

  function seatLayout(){
    const rows = [1,2,3,4];
    const cols = ['A','B','C','D'];
    const seats = [];
    rows.forEach(function(r){ cols.forEach(function(c){ seats.push(String(r)+c); }); });
    return seats;
  }

  function occupiedSeatsForTrip(tripKey){
    const base = ['2B','3C','4A'];
    let hash = 0;
    String(tripKey||'').split('').forEach(function(ch){ hash = ((hash<<5)-hash) + ch.charCodeAt(0); });
    const all = seatLayout();
    const extra = all.filter(function(_,i){ return (Math.abs(hash)+i) % 5 === 0; }).slice(0,3);
    return Array.from(new Set(base.concat(extra))).filter(function(s){ return all.indexOf(s) !== -1; });
  }

  function computeJourneyStatus(date, departureTime){
    const now = new Date();
    const tripDate = new Date((date||todayISO()) + 'T00:00:00');
    if (isNaN(tripDate.getTime())) return 'Scheduled';
    const dep = new Date(tripDate);
    const mins = toMins(departureTime || '07:00 AM');
    dep.setHours(Math.floor(mins/60), mins%60, 0, 0);
    const diffMs = now - dep;
    const diffMin = diffMs / 60000;
    const sameDay = now.toDateString() === tripDate.toDateString();
    if (!sameDay && now < tripDate) return 'Scheduled';
    if (!sameDay && now > tripDate) return 'Arrived';
    if (diffMin < -60) return 'Scheduled';
    if (diffMin < -10) return 'Boarding';
    if (diffMin < 0) return 'Boarding';
    if (diffMin < 30) return 'Departed';
    if (diffMin < 240) return 'In Transit';
    if (diffMin < 360) return 'Approaching Destination';
    return 'Arrived';
  }

  function statusClass(status){
    const map = {
      'Scheduled':'status--scheduled',
      'Boarding':'status--boarding',
      'Departed':'status--departed',
      'In Transit':'status--transit',
      'Approaching Destination':'status--approaching',
      'Arrived':'status--arrived',
      'Confirmed':'status--confirmed',
      'Cancelled':'status--cancelled',
      'Delayed':'status--delayed'
    };
    return map[status] || 'status--scheduled';
  }

  function initMobileNav(){
    const header = document.querySelector('.site-header');
    const nav = header && header.querySelector('.main-nav');
    if (!header || !nav || header.querySelector('.menu-toggle')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-toggle';
    btn.setAttribute('aria-label', 'Open menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span></span><span></span><span></span>';
    const actions = header.querySelector('.site-header__actions, .site-header__cta');
    if (actions) header.insertBefore(btn, actions); else header.appendChild(btn);
    btn.addEventListener('click', function(){
      const open = header.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        header.classList.remove('nav-open');
        btn.setAttribute('aria-expanded','false');
      });
    });
  }

  function updateAuthLinks(){
    const session = getSession();
    document.querySelectorAll('[data-auth-link]').forEach(function(el){
      if (session && session.name) {
        el.textContent = 'My Bookings';
        el.setAttribute('href', el.dataset.loggedInHref || el.getAttribute('href'));
      }
    });
    const nameEls = document.querySelectorAll('[data-user-name]');
    nameEls.forEach(function(el){ el.textContent = (session && session.name) ? session.name.split(' ')[0] : 'Guest'; });
  }

  function logout(){
    clearSession();
    window.location.href = pageHref('index.html');
  }

  function pathPrefix(){
    return window.location.pathname.replace(/\\/g,'/').indexOf('/pages/') !== -1 ? '../' : './';
  }

  function pageHref(name){
    const inPages = window.location.pathname.replace(/\\/g,'/').indexOf('/pages/') !== -1;
    if (name === 'index.html') return inPages ? '../index.html' : './index.html';
    return inPages ? './' + name : './pages/' + name;
  }

  function initCommon(){
    initMobileNav();
    updateAuthLinks();
    document.querySelectorAll('img').forEach(function(img){
      img.addEventListener('error', function(){
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        img.style.display = 'none';
      });
    });
  }

  global.Glideline = {
    STORAGE_KEYS, LOCATIONS, ROUTES, BUS_OPERATORS,
    load, save, remove, sessionLoad, sessionSave,
    uid, nextTripId, nextBookingRef, formatNaira,
    formatDateLong, formatDateShort, todayISO,
    getRouteById, getRouteByLocations, getPopularRoutes,
    getLocations, getTripsForRoute,
    getSearch, setSearch, getSelectedTrip, setSelectedTrip,
    getBookingDraft, setBookingDraft, clearBookingDraft,
    getBookings, saveBooking, updateBooking, getBookingByTripId,
    getSession, setSession, clearSession, getUsers, saveUser, findUserByEmail,
    getQuery, setText, seatLayout, occupiedSeatsForTrip,
    computeJourneyStatus, statusClass, initCommon, logout,
    pathPrefix, pageHref, toMins, fromMins
  };

  document.addEventListener('DOMContentLoaded', initCommon);
})(window);
