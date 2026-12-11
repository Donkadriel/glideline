/* Ticket details */
(function(){
  'use strict';
  const G = window.Glideline; if(!G) return;
  const q = G.getQuery();
  const tripId = q.tripId || sessionStorage.getItem('glideline_last_booking_trip');
  const booking = tripId ? G.getBookingByTripId(tripId) : null;
  const card = document.getElementById('ticket-card');
  const empty = document.getElementById('ticket-empty');
  if (!booking) {
    if (card) card.hidden = true;
    if (empty) empty.hidden = false;
    return;
  }
  function set(id, val){ const el=document.getElementById(id); if(el) el.textContent = val; }
  set('ticket-ref', booking.bookingRef || '-');
  set('ticket-trip-id', booking.tripId || '-');
  set('ticket-booking-status', booking.bookingStatus || 'Confirmed');
  set('ticket-booked-on', booking.createdAt ? new Date(booking.createdAt).toLocaleString('en-GB') : '-');
  set('ticket-name', (booking.passenger && booking.passenger.fullName) || '-');
  set('ticket-email', (booking.passenger && booking.passenger.email) || '-');
  set('ticket-phone', (booking.passenger && booking.passenger.phone) || '-');
  const nok = booking.passenger ? [booking.passenger.nextOfKin, booking.passenger.nextOfKinPhone].filter(Boolean).join(' / ') : '';
  set('ticket-nok', nok || '-');
  set('ticket-from', booking.from || '-');
  set('ticket-to', booking.to || '-');
  set('ticket-date', G.formatDateLong(booking.date));
  set('ticket-departure', booking.departureTime || '-');
  set('ticket-arrival', booking.arrivalTime || '-');
  set('ticket-duration', booking.duration || '-');
  set('ticket-route-id', booking.routeId || '-');
  set('ticket-operator', booking.operator || '-');
  set('ticket-vehicle', booking.vehicle || '-');
  set('ticket-reg', booking.reg || booking.vehicleId || '-');
  set('ticket-bus-type', booking.busType || '-');
  set('ticket-seats', (booking.selectedSeats||[]).join(', ') || '-');
  set('ticket-payment', booking.paymentMethod || '-');
  set('ticket-payment-status', booking.paymentStatus || '-');
  set('ticket-total', G.formatNaira(booking.totalAmount || 0));
  const status = booking.bookingStatus || 'Confirmed';
  const pill = document.getElementById('ticket-status');
  if (pill) { pill.textContent = status; pill.className = 'status-pill ' + (G.statusClass(status) || 'status--confirmed'); }
  const track = document.getElementById('track-this-trip');
  if (track) track.href = './track-journey.html?tripId=' + encodeURIComponent(booking.tripId);
  const printBtn = document.getElementById('print-ticket');
  if (printBtn) printBtn.addEventListener('click', function(){ window.print(); });
})();
