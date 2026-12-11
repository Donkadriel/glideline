/* Payment (simulated) */
(function(){
  'use strict';
  const G = window.Glideline; if(!G) return;
  const draft = G.getBookingDraft();
  if (!draft || !draft.tripKey || !(draft.selectedSeats||[]).length || !draft.passenger) {
    window.location.href = './passenger-info.html';
    return;
  }

  const routeLabel = draft.from + ' -> ' + draft.to;
  document.getElementById('sum-route').textContent = routeLabel;
  document.getElementById('sum-date').textContent = G.formatDateLong(draft.date);
  document.getElementById('sum-departure').textContent = (draft.departureTime||'') + (draft.arrivalTime ? ' - ' + draft.arrivalTime : '');
  document.getElementById('sum-operator').textContent = draft.operator || '-';
  document.getElementById('sum-seats').textContent = (draft.selectedSeats||[]).join(', ');
  document.getElementById('sum-passenger').textContent = (draft.passenger && draft.passenger.fullName) || '-';
  const total = (draft.selectedSeats||[]).length * Number(draft.pricePerSeat||0);
  document.getElementById('sum-total').textContent = G.formatNaira(total);

  const payBtn = document.getElementById('pay-now-btn');
  const err = document.getElementById('payment-error');
  const methods = document.getElementsByName('paymentMethod');

  function getMethod(){
    for (let i=0;i<methods.length;i++){ if(methods[i].checked) return methods[i].value; }
    return '';
  }

  payBtn.addEventListener('click', function(){
    const method = getMethod();
    if (!method) { err.textContent = 'Please select a payment method.'; return; }
    err.textContent = '';
    payBtn.disabled = true;
    payBtn.textContent = 'Processing payment...';

    setTimeout(function(){
      const booking = Object.assign({}, draft, {
        tripId: draft.tripId || G.nextTripId(),
        bookingRef: draft.bookingRef || G.nextBookingRef(),
        paymentMethod: method,
        paymentStatus: 'Paid',
        bookingStatus: 'Confirmed',
        totalAmount: total,
        createdAt: new Date().toISOString()
      });
      G.saveBooking(booking);
      G.clearBookingDraft();
      try { sessionStorage.setItem('glideline_last_booking_trip', booking.tripId); } catch(e){}
      window.location.href = './booking-confirmation.html?tripId=' + encodeURIComponent(booking.tripId);
    }, 900);
  });
})();
