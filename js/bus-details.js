/* Bus details / seat selection */
(function(){
  'use strict';
  const G = window.Glideline;
  if (!G) return;
  const q = G.getQuery();
  const draft = G.getBookingDraft();
  const selectedTrip = G.getSelectedTrip();
  const search = G.getSearch() || {};

  const trip = (draft && draft.tripKey) ? draft : selectedTrip;
  if (!trip) {
    window.location.href = './search.html';
    return;
  }

  const route = G.getRouteById(trip.routeId) || G.getRouteByLocations((trip.from)||search.from, (trip.to)||search.to) || {id:'RTE-CUSTOM', from:(trip.from)||search.from, to:(trip.to)||search.to, duration:(trip.duration)||'-'};
  const passengersNeeded = Number(trip.passengers || search.passengers || 1);
  const state = Object.assign({
    tripId: draft && draft.tripId ? draft.tripId : G.nextTripId(),
    bookingRef: draft && draft.bookingRef ? draft.bookingRef : G.nextBookingRef(),
    routeId: route.id,
    from: trip.from,
    to: trip.to,
    date: trip.date || search.date || G.todayISO(),
    departureTime: trip.departureTime,
    arrivalTime: trip.arrivalTime,
    duration: trip.duration || route.duration,
    operator: trip.operator,
    operatorId: trip.operatorId,
    busType: trip.busType,
    vehicle: trip.vehicle,
    reg: trip.reg,
    amenities: trip.amenities || [],
    pricePerSeat: trip.price,
    passengers: passengersNeeded,
    selectedSeats: Array.isArray(draft && draft.selectedSeats) ? draft.selectedSeats.slice() : []
  }, trip);

  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];}); }
  function fmtSeats(arr){ return arr.length ? arr.join(', ') : 'None'; }

  function renderSummary(){
    const routeLabel = state.from + ' -> ' + state.to;
    document.getElementById('bus-operator').textContent = state.operator || '-';
    document.getElementById('bus-route').innerHTML = esc(state.from) + ' <img src="../icons/arrorw-right.png" alt="to" class="inline-arrow"> ' + esc(state.to);
    document.getElementById('bus-meta').textContent = G.formatDateLong(state.date) + ' | ' + state.departureTime + ' - ' + state.arrivalTime + ' | ' + state.passengers + ' passenger' + (Number(state.passengers)===1?'':'s');
    document.getElementById('bus-price').textContent = G.formatNaira(state.pricePerSeat);
    document.getElementById('bus-subtitle').textContent = 'Review the trip details for ' + routeLabel + ' and choose your preferred seats.';
    document.getElementById('sum-route').textContent = routeLabel;
    document.getElementById('sum-date').textContent = G.formatDateLong(state.date);
    document.getElementById('sum-operator').textContent = state.operator || '-';
    document.getElementById('sum-departure').textContent = state.departureTime || '-';
    document.getElementById('sum-price').textContent = G.formatNaira(state.pricePerSeat);
    updateTotals();
    const back = document.getElementById('back-to-search');
    if (back) back.href = './search.html?from=' + encodeURIComponent(state.from) + '&to=' + encodeURIComponent(state.to) + '&date=' + encodeURIComponent(state.date) + '&passengers=' + encodeURIComponent(state.passengers);
  }

  function updateTotals(){
    document.getElementById('sum-seats').textContent = fmtSeats(state.selectedSeats);
    document.getElementById('sum-total').textContent = G.formatNaira(state.selectedSeats.length * Number(state.pricePerSeat || 0));
    const err = document.getElementById('seat-error');
    if (err) err.textContent = '';
  }

  function renderSeats(){
    const grid = document.getElementById('seat-grid');
    const occupied = G.occupiedSeatsForTrip(state.tripKey);
    const all = G.seatLayout();
    grid.innerHTML = '';
    all.forEach(function(seatId, index){
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seat';
      btn.dataset.seat = seatId;
      btn.textContent = seatId;
      btn.setAttribute('aria-label', 'Seat ' + seatId);
      const isOccupied = occupied.indexOf(seatId) !== -1;
      const isSelected = state.selectedSeats.indexOf(seatId) !== -1;
      if (isOccupied) {
        btn.classList.add('is-occupied');
        btn.disabled = true;
        btn.setAttribute('aria-label', 'Seat ' + seatId + ' unavailable');
      } else if (isSelected) {
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.setAttribute('aria-pressed', 'false');
      }
      btn.addEventListener('click', function(){ toggleSeat(seatId, btn, occupied); });
      grid.appendChild(btn);
      if (index % 4 === 1) {
        const spacer = document.createElement('div');
        spacer.className = 'seat-aisle';
        spacer.setAttribute('aria-hidden','true');
        grid.appendChild(spacer);
      }
    });
  }

  function toggleSeat(seatId, btn, occupied){
    if (occupied.indexOf(seatId) !== -1) return;
    const idx = state.selectedSeats.indexOf(seatId);
    const err = document.getElementById('seat-error');
    if (idx !== -1) {
      state.selectedSeats.splice(idx,1);
      btn.classList.remove('is-selected');
      btn.setAttribute('aria-pressed','false');
    } else {
      if (state.selectedSeats.length >= passengersNeeded) {
        if (err) err.textContent = 'You can only select ' + passengersNeeded + ' seat' + (passengersNeeded===1?'':'s') + ' for this booking.';
        return;
      }
      state.selectedSeats.push(seatId);
      state.selectedSeats.sort();
      btn.classList.add('is-selected');
      btn.setAttribute('aria-pressed','true');
    }
    if (err) err.textContent = '';
    updateTotals();
  }

  function persistAndContinue(){
    const err = document.getElementById('seat-error');
    if (state.selectedSeats.length !== passengersNeeded) {
      if (err) err.textContent = 'Please select exactly ' + passengersNeeded + ' seat' + (passengersNeeded===1?'':'s') + ' to continue.';
      return;
    }
    G.setBookingDraft(Object.assign({}, state, {
      selectedSeats: state.selectedSeats.slice(),
      totalAmount: state.selectedSeats.length * Number(state.pricePerSeat || 0)
    }));
    G.setSelectedTrip(Object.assign({}, state));
    window.location.href = './passenger-info.html';
  }

  document.getElementById('continue-to-passenger').addEventListener('click', persistAndContinue);

  renderSummary();
  renderSeats();
})();
