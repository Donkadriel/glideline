/* Operator dashboard (frontend demo metrics) */
(function(){
  'use strict';
  const G = window.Glideline; if(!G) return;
  const bookings = G.getBookings();
  const totalTrips = bookings.length;
  const totalRevenue = bookings.reduce(function(sum,b){ return sum + (Number(b.totalAmount)||0); }, 0);
  const seatsBooked = bookings.reduce(function(sum,b){ return sum + ((b.selectedSeats && b.selectedSeats.length) || 0); }, 0);
  const maxSeatsPerTrip = 16;
  const occupancy = totalTrips ? Math.round((seatsBooked / (totalTrips * maxSeatsPerTrip)) * 100) : 0;
  const profit = Math.round(totalRevenue * 0.30);

  function set(id, val){ const el=document.getElementById(id); if(el) el.textContent = val; }
  set('stat-trips', String(totalTrips));
  set('stat-occupancy', occupancy + '%');
  set('stat-revenue', G.formatNaira(totalRevenue));
  set('stat-profit', G.formatNaira(profit));

  const body = document.getElementById('dashboard-bookings-body');
  const empty = document.getElementById('dashboard-empty');
  if (!body) return;
  if (!bookings.length){
    body.innerHTML = '';
    if (empty) empty.hidden = false;
    return;
  }
  if (empty) empty.hidden = true;
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];}); }
  body.innerHTML = bookings.slice(0,6).map(function(b){
    const status = b.bookingStatus || 'Confirmed';
    return '<tr>' +
      '<td>' + esc(b.tripId) + '</td>' +
      '<td>' + esc(b.from) + ' to ' + esc(b.to) + '</td>' +
      '<td>' + esc(G.formatDateShort(b.date)) + '</td>' +
      '<td>' + esc((b.selectedSeats||[]).length) + '</td>' +
      '<td>' + esc(G.formatNaira(b.totalAmount||0)) + '</td>' +
      '<td><span class="status-pill ' + (G.statusClass(status)||'status--confirmed') + '">' + esc(status) + '</span></td>' +
    '</tr>';
  }).join('');
})();
