/* Passenger info */
(function(){
  'use strict';
  const G = window.Glideline; if(!G) return;
  const draft = G.getBookingDraft();
  if (!draft || !draft.tripKey || !(draft.selectedSeats||[]).length) {
    window.location.href = './bus-details.html';
    return;
  }

  function setSum(){
    const routeLabel = draft.from + ' -> ' + draft.to;
    document.getElementById('sum-route').textContent = routeLabel;
    document.getElementById('sum-date').textContent = G.formatDateLong(draft.date);
    document.getElementById('sum-departure').textContent = (draft.departureTime || '') + (draft.arrivalTime ? ' - ' + draft.arrivalTime : '');
    document.getElementById('sum-operator').textContent = draft.operator || '-';
    document.getElementById('sum-seats').textContent = (draft.selectedSeats||[]).join(', ');
    document.getElementById('sum-total').textContent = G.formatNaira((draft.selectedSeats||[]).length * Number(draft.pricePerSeat||0));
  }

  const form = document.getElementById('passenger-form');
  const err = document.getElementById('passenger-error');
  const session = G.getSession();
  const p = draft.passenger || {};
  if (session) {
    if (!p.fullName && session.name) p.fullName = session.name;
    if (!p.email && session.email) p.email = session.email;
    if (!p.phone && session.phone) p.phone = session.phone;
  }
  const nameEl = document.getElementById('passenger-name');
  const emailEl = document.getElementById('passenger-email');
  const phoneEl = document.getElementById('passenger-phone');
  const nokEl = document.getElementById('passenger-nok');
  const nokPhoneEl = document.getElementById('passenger-nok-phone');
  if (nameEl && p.fullName) nameEl.value = p.fullName;
  if (emailEl && p.email) emailEl.value = p.email;
  if (phoneEl && p.phone) phoneEl.value = p.phone;
  if (nokEl && p.nextOfKin) nokEl.value = p.nextOfKin;
  if (nokPhoneEl && p.nextOfKinPhone) nokPhoneEl.value = p.nextOfKinPhone;

  function showError(msg){ if(err){ err.textContent = msg || ''; } }
  function validEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function validPhone(v){ return /^[0-9+()\-\s]{7,20}$/.test(v); }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    const passenger = {
      fullName: nameEl.value.trim(),
      email: emailEl.value.trim(),
      phone: phoneEl.value.trim(),
      nextOfKin: nokEl.value.trim(),
      nextOfKinPhone: nokPhoneEl.value.trim()
    };
    if (!passenger.fullName) { showError('Please enter the passenger full name.'); nameEl.focus(); return; }
    if (!passenger.email || !validEmail(passenger.email)) { showError('Please enter a valid email address.'); emailEl.focus(); return; }
    if (!passenger.phone || !validPhone(passenger.phone)) { showError('Please enter a valid phone number.'); phoneEl.focus(); return; }
    if (!passenger.nextOfKin) { showError('Please enter next of kin name.'); nokEl.focus(); return; }
    if (!passenger.nextOfKinPhone || !validPhone(passenger.nextOfKinPhone)) { showError('Please enter a valid next of kin phone number.'); nokPhoneEl.focus(); return; }
    showError('');
    G.setBookingDraft(Object.assign({}, draft, { passenger: passenger }));
    window.location.href = './payment.html';
  });

  setSum();
})();
