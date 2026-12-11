/* Search results: render from shared data, then sort/filter. */
(function () {
  'use strict';
  const G = window.Glideline;
  const list = document.querySelector('[data-trips]');
  if (!list) return;

  const form = document.querySelector('[data-filters]');
  const empty = document.querySelector('[data-empty]');
  const sort = document.querySelector('[data-sort]');
  const summaryFrom = document.getElementById('summary-from');
  const summaryTo = document.getElementById('summary-to');
  const summaryDate = document.getElementById('summary-date');
  const summaryPassengers = document.getElementById('summary-passengers');

  const query = G ? G.getQuery() : {};
  const stored = G ? G.getSearch() : null;
  const search = {
    from: query.from || (stored && stored.from) || 'Lagos',
    to: query.to || (stored && stored.to) || 'Abuja',
    date: query.date || (stored && stored.date) || (G ? G.todayISO() : ''),
    passengers: Number(query.passengers || (stored && stored.passengers) || 1)
  };
  if (G) G.setSearch(search);

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }

  function updateSummary(){
    if (summaryFrom) summaryFrom.textContent = search.from;
    if (summaryTo) summaryTo.textContent = search.to;
    if (summaryDate) summaryDate.textContent = search.date ? (G ? G.formatDateLong(search.date) : search.date) : 'Select a date';
    if (summaryPassengers) summaryPassengers.textContent = search.passengers + ' passenger' + (search.passengers === 1 ? '' : 's');
  }

  function renderTrips(){
    updateSummary();
    if (!G) { list.innerHTML = ''; return; }
    const route = G.getRouteByLocations(search.from, search.to);
    const trips = route ? G.getTripsForRoute(route, search.date, search.passengers) : [];
    if (!route) {
      list.innerHTML = '<li class="search-notice">No direct route was found for ' + esc(search.from) + ' to ' + esc(search.to) + '. <a class="link" href="./trip.html">Change route</a></li>';
      if (empty) empty.hidden = true;
      return;
    }
    if (!trips.length) {
      list.innerHTML = '';
      if (empty) { empty.hidden = false; empty.textContent = 'No trips are available for this route on the selected date.'; }
      return;
    }
    list.innerHTML = trips.map(function(trip){
      return '<li class="trip" data-price="' + trip.price + '" data-time="' + timeBucket(trip.departureTime) + '" data-bus-type="' + esc(trip.busType.toLowerCase()) + '" data-departure="' + G.toMins(trip.departureTime) + '" data-rating="' + trip.rating + '" data-trip-key="' + esc(trip.tripKey) + '">' +
        '<div class="trip__operator">' +
          '<p class="trip__operator-name">' + esc(trip.operator) + '</p>' +
          '<div class="trip__rating">' +
            '<div class="stars" aria-label="' + esc(trip.rating) + ' out of 5 stars">' + stars(trip.rating) + '</div>' +
            '<span class="trip__reviews">' + esc(trip.rating) + ' (' + esc(trip.reviews) + ')</span>' +
          '</div>' +
          '<p class="trip__meta-line"><span>' + esc(trip.busType) + '</span><span class="trip__dot" aria-hidden="true">&bull;</span><span>' + esc(trip.seatsAvailable) + ' seats left</span></p>' +
        '</div>' +
        '<div class="trip__times">' +
          '<span class="trip__time">' + esc(trip.departureTime) + '</span>' +
          '<span class="trip__duration">' + esc(trip.duration) + '</span>' +
          '<span class="trip__time">' + esc(trip.arrivalTime) + '</span>' +
        '</div>' +
        '<div class="trip__book">' +
          '<p class="trip__price">' + esc(G.formatNaira(trip.price)) + '</p>' +
          '<p class="trip__price-label">per seat</p>' +
          '<button type="button" class="button button--primary button--md trip__button js-select-seat" data-trip-key="' + esc(trip.tripKey) + '">' +
            'Select Seats <img src="../icons/arrow_right_white.png" alt="" class="icon icon--sm">' +
          '</button>' +
        '</div>' +
      '</li>';
    }).join('');

    list.querySelectorAll('.js-select-seat').forEach(function(btn){
      btn.addEventListener('click', function(){
        const key = btn.getAttribute('data-trip-key');
        const trip = trips.find(function(t){ return t.tripKey === key; });
        if (!trip) return;
        G.setSelectedTrip(trip);
        G.setBookingDraft(Object.assign({}, trip, { selectedSeats: [], passenger: (G.getBookingDraft() && G.getBookingDraft().passenger) || null }));
        window.location.href = './bus-details.html?trip=' + encodeURIComponent(key);
      });
    });
  }

  function stars(rating){
    const full = Math.round(Number(rating) || 0);
    let out = '';
    for(let i=0;i<5;i++){
      const filled = i < full;
      out += '<img src="../icons/Star.png" alt="" class="stars__icon' + (filled ? '' : ' stars__icon--empty') + '">';
    }
    return out;
  }

  function timeBucket(timeStr){
    const mins = G ? G.toMins(timeStr) : 0;
    if (mins < 720) return 'morning';
    if (mins < 1080) return 'afternoon';
    return 'evening';
  }

  renderTrips();

  function tripEls(){ return Array.from(list.querySelectorAll('.trip')); }
  const comparators = {
    'price-asc': function(a,b){ return Number(a.dataset.price) - Number(b.dataset.price); },
    'price-desc': function(a,b){ return Number(b.dataset.price) - Number(a.dataset.price); },
    'departure': function(a,b){ return Number(a.dataset.departure) - Number(b.dataset.departure); },
    'rating': function(a,b){ return Number(b.dataset.rating) - Number(a.dataset.rating); }
  };

  if (sort) {
    const sortTrigger = sort.querySelector('.sort__trigger');
    const sortLabel = sort.querySelector('.sort__label');
    const sortMenu = sort.querySelector('.sort__menu');
    const sortOptions = Array.from(sort.querySelectorAll('.sort__option'));
    function openSort(){ if(!sortMenu) return; sortMenu.hidden=false; if(sortTrigger) sortTrigger.setAttribute('aria-expanded','true'); }
    function closeSort(opts){ if(!sortMenu) return; sortMenu.hidden=true; if(sortTrigger) sortTrigger.setAttribute('aria-expanded','false'); if(opts && opts.focusTrigger && sortTrigger) sortTrigger.focus(); }
    function applySort(value){ const cmp=comparators[value]; if(!cmp) return; tripEls().sort(cmp).forEach(function(el){ list.appendChild(el); }); }
    if (sortTrigger) sortTrigger.addEventListener('click', function(){ if (sortMenu && sortMenu.hidden) openSort(); else closeSort(); });
    sortOptions.forEach(function(option){
      option.addEventListener('click', function(){
        sortOptions.forEach(function(item){ item.setAttribute('aria-selected', String(item===option)); });
        if (sortLabel) sortLabel.textContent = option.textContent.trim();
        applySort(option.dataset.sortValue);
        closeSort({focusTrigger:true});
      });
    });
    document.addEventListener('pointerdown', function(e){ if (sortMenu && !sortMenu.hidden && !sort.contains(e.target)) closeSort(); });
    sort.addEventListener('keydown', function(e){ if(e.key==='Escape' && sortMenu && !sortMenu.hidden){ e.preventDefault(); closeSort({focusTrigger:true}); } });
  }

  function checkedValues(name){ return Array.from(form ? form.querySelectorAll('input[name="'+name+'"]:checked') : []).map(function(i){ return i.value; }); }
  function matchesPrice(trip){
    const selected = checkedValues('price');
    if (!selected.length) return true;
    const price = Number(trip.dataset.price);
    return selected.some(function(v){
      if (v==='10-15') return price >= 10000 && price < 15000;
      if (v==='15-20') return price >= 15000 && price < 20000;
      if (v==='20-plus') return price >= 20000;
      return true;
    });
  }
  function matchesTime(trip){
    const selected = checkedValues('time');
    if (!selected.length) return true;
    return selected.indexOf(trip.dataset.time) !== -1;
  }
  function matchesBusType(trip){
    const selected = form ? form.querySelector('input[name="bus-type"]:checked') : null;
    if (!selected || selected.value === 'all') return true;
    return trip.dataset.busType === selected.value;
  }
  function applyFilters(){
    let visible = 0;
    tripEls().forEach(function(trip){
      const show = matchesPrice(trip) && matchesTime(trip) && matchesBusType(trip);
      trip.hidden = !show;
      visible += show ? 1 : 0;
    });
    if (empty) {
      const hasTrips = tripEls().length > 0;
      if (hasTrips) empty.hidden = visible > 0;
    }
  }
  if (form) {
    form.addEventListener('change', applyFilters);
    form.addEventListener('reset', function(){ window.setTimeout(applyFilters, 0); });
  }
})();

