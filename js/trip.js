/* Trip page: populate route selectors and render popular routes */
(function () {
  'use strict';
  const G = window.Glideline;
  if (!G) return;

  const form = document.getElementById('trip-search-form');
  const fromSel = document.getElementById('trip-from');
  const toSel = document.getElementById('trip-to');
  const dateInput = document.getElementById('trip-date');
  const paxSel = document.getElementById('trip-passengers');
  const status = document.getElementById('trip-search-status');
  const routesList = document.getElementById('trip-popular-routes');

  function setStatus(msg, err) {
    if (!status) return;
    status.textContent = msg || '';
    status.style.color = err ? '#c2410c' : '';
    status.style.marginTop = '0.5rem';
    status.style.font = '500 0.9rem/1.4rem Inter, sans-serif';
  }

  function populateLocations() {
    const locations = G.getLocations();
    const search = G.getSearch() || {};
    const q = G.getQuery();
    const fromVal = q.from || search.from || 'Lagos';
    const toVal = q.to || search.to || 'Abuja';
    fromSel.innerHTML = '<option value="">Select departure city</option>' + locations.map(function (c) {
      return '<option value="' + c + '"' + (c === fromVal ? ' selected' : '') + '>' + c + '</option>';
    }).join('');
    toSel.innerHTML = '<option value="">Select destination city</option>' + locations.map(function (c) {
      return '<option value="' + c + '"' + (c === toVal ? ' selected' : '') + '>' + c + '</option>';
    }).join('');
    const today = G.todayISO();
    dateInput.min = today;
    const d = q.date || search.date || today;
    dateInput.value = d;
    const pax = q.passengers || search.passengers || '1';
    paxSel.value = String(pax);
  }

  function renderRoutes() {
    if (!routesList) return;
    const routes = G.getPopularRoutes().slice(0, 3);
    routesList.innerHTML = routes.map(function (r) {
      const imgSrc = '../img/' + r.image;
      const badgeClass = r.availability === 'Limited' ? 'badge badge--limited' : 'badge badge--in-stock';
      return '<li>' +
        '<article class="route-card">' +
          '<img class="route-card__image" src="' + imgSrc + '" alt="' + r.from + ' to ' + r.to + ' route">' +
          '<div class="route-card__body">' +
            '<div class="route-card__header">' +
              '<h3 class="route-card__title">' +
                '<span>' + r.from + '</span>' +
                '<img src="../icons/arrorw-right.png" alt="" class="">' +
                '<span class="visually-hidden">to</span>' +
                '<span>' + r.to + '</span>' +
              '</h3>' +
              '<span class="' + badgeClass + '">' + r.availability + '</span>' +
            '</div>' +
            '<ul class="route-card__meta">' +
              '<li class="route-card__meta-item">' +
                '<img src="../icons/clock_dark_blue.png" alt="" class="icon icon--sm">' +
                '<span><span class="visually-hidden">Duration: </span>~ ' + r.duration + '</span>' +
              '</li>' +
              '<li class="route-card__meta-item">' +
                '<img src="../icons/bus_front_2.png" alt="" class="icon icon--md">' +
                '<span>From ' + G.formatNaira(r.price) + '</span>' +
              '</li>' +
            '</ul>' +
            '<div class="route-card__actions">' +
              '<a class="link" href="./search.html?from=' + encodeURIComponent(r.from) + '&to=' + encodeURIComponent(r.to) + '&date=' + encodeURIComponent(dateInput.value || G.todayISO()) + '&passengers=' + encodeURIComponent(paxSel.value || '1') + '">' +
                'View Details<span class="visually-hidden"> for ' + r.from + ' to ' + r.to + '</span>' +
                '<img src="../icons/chevron_right.png" alt="" class="">' +
              '</a>' +
              '<button class="button button--primary button--md js-book-route" type="button" data-from="' + r.from + '" data-to="' + r.to + '">' +
                '<span>Book Now<span class="visually-hidden"> ' + r.from + ' to ' + r.to + '</span></span>' +
                '<img src="../icons/arrow_right_white.png" alt="" class="">' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</article>' +
      '</li>';
    }).join('');

    routesList.querySelectorAll('.js-book-route').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const from = btn.getAttribute('data-from');
        const to = btn.getAttribute('data-to');
        const date = dateInput.value || G.todayISO();
        const passengers = paxSel.value || '1';
        if (!date) { setStatus('Please select a travel date.', true); return; }
        G.setSearch({ from: from, to: to, date: date, passengers: Number(passengers) });
        window.location.href = './search.html?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to) + '&date=' + encodeURIComponent(date) + '&passengers=' + encodeURIComponent(passengers);
      });
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const from = fromSel.value.trim();
      const to = toSel.value.trim();
      const date = dateInput.value;
      const passengers = paxSel.value || '1';
      if (!from) { setStatus('Please select a departure city.', true); fromSel.focus(); return; }
      if (!to) { setStatus('Please select a destination city.', true); toSel.focus(); return; }
      if (from === to) { setStatus('Departure and destination must be different.', true); toSel.focus(); return; }
      if (!date) { setStatus('Please select a travel date.', true); dateInput.focus(); return; }
      if (date < G.todayISO()) { setStatus('Please choose today or a future date.', true); dateInput.focus(); return; }
      const route = G.getRouteByLocations(from, to);
      G.setSearch({ from: from, to: to, date: date, passengers: Number(passengers), routeId: route ? route.id : null });
      window.location.href = './search.html?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to) + '&date=' + encodeURIComponent(date) + '&passengers=' + encodeURIComponent(passengers);
    });
  }

  populateLocations();
  renderRoutes();
})();
