/* Popular routes page */
(function(){
  'use strict';
  const G = window.Glideline;
  if (!G) return;
  const grid = document.getElementById('popular-routes-grid');
  const searchInput = document.getElementById('route-search');
  const empty = document.getElementById('routes-empty');

  function render(filter){
    const q = String(filter || '').trim().toLowerCase();
    const routes = G.ROUTES.filter(function(r){
      if (!q) return true;
      return r.from.toLowerCase().indexOf(q) !== -1 || r.to.toLowerCase().indexOf(q) !== -1;
    });
    if (!routes.length){
      grid.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    grid.innerHTML = routes.map(function(r){
      const limited = r.availability === 'Limited';
      return '<article class="route-card">' +
        '<img class="route-card__image" src="../img/' + r.image + '" alt="' + r.from + ' to ' + r.to + '">' +
        '<div class="route-card__body">' +
          '<div class="route-card__top">' +
            '<h3 class="route-card__route"><span>' + r.from + '</span><img src="../icons/arrorw-right.png" alt="to"><span>' + r.to + '</span></h3>' +
            '<span class="route-card__badge' + (limited ? ' route-card__badge--limited' : '') + '">' + r.availability + '</span>' +
          '</div>' +
          '<div class="route-card__meta">' +
            '<span><img src="../icons/clock_dark_blue.png" alt="">~ ' + r.duration + '</span>' +
            '<span><img src="../icons/bus_front_2.png" alt="">From ' + G.formatNaira(r.price) + '</span>' +
          '</div>' +
          '<div class="route-card__footer">' +
            '<span class="route-card__price">' + G.formatNaira(r.price) + ' <small>/ seat</small></span>' +
            (limited
              ? '<button class="btn btn--ghost btn--sm" type="button" disabled>Unavailable</button>'
              : '<button class="btn btn--primary btn--sm js-book-route" type="button" data-from="' + r.from + '" data-to="' + r.to + '">Book Now</button>') +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    grid.querySelectorAll('.js-book-route').forEach(function(btn){
      btn.addEventListener('click', function(){
        const from = btn.getAttribute('data-from');
        const to = btn.getAttribute('data-to');
        const search = G.getSearch() || {};
        const date = search.date || G.todayISO();
        const passengers = search.passengers || 1;
        G.setSearch({ from: from, to: to, date: date, passengers: Number(passengers) });
        window.location.href = './search.html?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to) + '&date=' + encodeURIComponent(date) + '&passengers=' + encodeURIComponent(passengers);
      });
    });
  }

  if (searchInput) searchInput.addEventListener('input', function(){ render(searchInput.value); });
  render('');
})();
