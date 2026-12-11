/* Bookings list */
(function(){
  'use strict';
  const G = window.Glideline; if(!G) return;
  const body = document.getElementById('bookings-body');
  const empty = document.getElementById('bookings-empty');
  const count = document.getElementById('bookings-count');
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];}); }
  function render(){
    const bookings = G.getBookings();
    if (count) count.textContent = bookings.length + ' booking' + (bookings.length===1?'':'s');
    if (!bookings.length){
      body.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    body.innerHTML = bookings.map(function(b){
      const status = b.bookingStatus || 'Confirmed';
      const statusClass = G.statusClass ? G.statusClass(status) : 'status--confirmed';
      return '<tr>' +
        '<td data-label="Trip ID"><strong>' + esc(b.tripId) + '</strong></td>' +
        '<td data-label="Route">' + esc(b.from) + ' to ' + esc(b.to) + '</td>' +
        '<td data-label="Travel Date">' + esc(G.formatDateLong(b.date)) + '</td>' +
        '<td data-label="Seats">' + esc((b.selectedSeats||[]).join(', ') || '-') + '</td>' +
        '<td data-label="Amount">' + esc(G.formatNaira(b.totalAmount || 0)) + '</td>' +
        '<td data-label="Status"><span class="status-pill ' + statusClass + '">' + esc(status) + '</span></td>' +
        '<td data-label="Actions"><div class="table-actions">' +
          '<a class="btn btn--ghost btn--sm" href="./ticket.html?tripId=' + encodeURIComponent(b.tripId) + '">View Ticket</a>' +
          '<a class="btn btn--primary btn--sm" href="./track-journey.html?tripId=' + encodeURIComponent(b.tripId) + '">Track Bus</a>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }
  render();
})();
