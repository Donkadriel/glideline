/* Booking confirmation */
(function(){
  'use strict';
  const G = window.Glideline; if(!G) return;
  const q = G.getQuery();
  const tripId = q.tripId || sessionStorage.getItem('glideline_last_booking_trip');
  const booking = tripId ? G.getBookingByTripId(tripId) : null;
  if (!booking) {
    window.location.href = './bookings.html';
    return;
  }
  function set(id, val){ const el=document.getElementById(id); if(el) el.textContent = val; }
  set('conf-ref', booking.bookingRef || '-');
  set('conf-trip-id', booking.tripId || '-');
  set('conf-status', booking.bookingStatus || 'Confirmed');
  set('conf-payment', booking.paymentMethod || '-');
  set('conf-route', booking.from + ' to ' + booking.to);
  set('conf-date', G.formatDateLong(booking.date));
  set('conf-time', (booking.departureTime||'-') + ' - ' + (booking.arrivalTime||'-'));
  set('conf-seats', (booking.selectedSeats||[]).join(', ') || '-');
  set('conf-name', (booking.passenger && booking.passenger.fullName) || '-');
  set('conf-email', (booking.passenger && booking.passenger.email) || '-');
  set('conf-phone', (booking.passenger && booking.passenger.phone) || '-');
  set('conf-operator', booking.operator || '-');
  set('conf-price', G.formatNaira(booking.pricePerSeat || 0));
  set('conf-seat-count', String((booking.selectedSeats||[]).length));
  set('conf-total', G.formatNaira(booking.totalAmount || 0));
  const ticketBtn = document.getElementById('view-ticket-btn');
  if (ticketBtn) ticketBtn.href = './ticket.html?tripId=' + encodeURIComponent(booking.tripId);
})();
