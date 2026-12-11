/* Track journey (simulated) */
(function(){
  'use strict';
  const G = window.Glideline; if(!G) return;
  const form = document.getElementById('track-form');
  const input = document.getElementById('track-trip-id');
  const errorEl = document.getElementById('track-error');
  const result = document.getElementById('track-result');
  const empty = document.getElementById('track-empty');
  const steps = ['Scheduled','Boarding','Departed','In Transit','Approaching Destination','Arrived'];

  function showError(msg){ if (errorEl) errorEl.textContent = msg || ''; }
  function pctFor(status){
    const idx = steps.indexOf(status);
    if (idx < 0) return 10;
    return Math.max(10, Math.round(((idx+1) / steps.length) * 100));
  }

  function render(booking){
    if (!booking){
      result.hidden = true;
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    result.hidden = false;
    const status = G.computeJourneyStatus(booking.date, booking.departureTime);
    document.getElementById('track-id').textContent = booking.tripId;
    document.getElementById('track-route').textContent = booking.from + ' to ' + booking.to;
    const pill = document.getElementById('track-status-pill');
    pill.textContent = status;
    pill.className = 'status-pill ' + (G.statusClass(status) || 'status--scheduled');
    document.getElementById('track-progress-fill').style.width = pctFor(status) + '%';
    document.getElementById('track-departure').textContent = booking.departureTime || '-';
    document.getElementById('track-arrival').textContent = booking.arrivalTime || '-';
    document.getElementById('track-date').textContent = G.formatDateLong(booking.date);
    document.getElementById('track-operator').textContent = booking.operator || '-';
    document.getElementById('track-vehicle').textContent = (booking.vehicle || '-') + (booking.reg ? ' (' + booking.reg + ')' : '');
    document.getElementById('track-seats').textContent = (booking.selectedSeats || []).join(', ') || '-';
    const currentIdx = steps.indexOf(status);
    result.querySelectorAll('.track-step').forEach(function(el){
      const step = el.getAttribute('data-step');
      const idx = steps.indexOf(step);
      el.classList.toggle('is-complete', idx !== -1 && idx < currentIdx);
      el.classList.toggle('is-current', idx === currentIdx);
    });
  }

  function lookup(raw){
    const id = String(raw||'').trim();
    if (!id){ showError('Please enter a Trip ID.'); render(null); return; }
    showError('');
    const booking = G.getBookingByTripId(id) || G.getBookings().find(function(b){
      return String(b.tripId||'').toLowerCase() === id.toLowerCase() || String(b.bookingRef||'').toLowerCase() === id.toLowerCase();
    });
    if (!booking){ showError('No booking was found for that Trip ID. Check the ID and try again.'); render(null); return; }
    input.value = booking.tripId;
    render(booking);
    const url = new URL(window.location.href);
    url.searchParams.set('tripId', booking.tripId);
    history.replaceState({}, '', url);
  }

  form.addEventListener('submit', function(e){ e.preventDefault(); lookup(input.value); });

  const q = G.getQuery();
  const initial = q.tripId || sessionStorage.getItem('glideline_last_booking_trip') || '';
  if (initial) { input.value = initial; lookup(initial); }
})();
