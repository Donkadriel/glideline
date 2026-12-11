/* Help & Support page */
(function(){
  'use strict';
  const phone = '+2348000000000';
  const phoneDisplay = '+234 800 000 0000';
  const email = 'support@glidelinetransit.com';
  const note = document.getElementById('support-note');
  function setNote(msg){ if(note) note.textContent = msg || ''; }

  const p = document.getElementById('support-phone-display');
  const e = document.getElementById('support-email-display');
  const w = document.getElementById('support-whatsapp-display');
  if (p) p.textContent = phoneDisplay;
  if (e) e.textContent = email;
  if (w) w.textContent = phoneDisplay;

  document.querySelectorAll('.js-support-action').forEach(function(btn){
    btn.addEventListener('click', function(){
      const action = btn.getAttribute('data-action');
      if (action === 'phone') {
        setNote('Opening your phone app...');
        window.location.href = 'tel:' + phone;
      } else if (action === 'email') {
        setNote('Opening your email app...');
        window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('GlideLine Support Request');
      } else if (action === 'whatsapp') {
        setNote('Opening WhatsApp...');
        const text = encodeURIComponent('Hello GlideLine Support, I need help with my booking.');
        window.open('https://wa.me/2348000000000?text=' + text, '_blank', 'noopener');
      }
    });
  });
})();
