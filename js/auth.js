/* Auth (login/signup) - frontend demo only */
(function () {
  'use strict';
  const G = window.Glideline;
  if (!G) return;

  function setError(el, msg) { if (el) el.textContent = msg || ''; }
  function validEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function validPhone(v){ return /^[0-9+()\-\s]{7,20}$/.test(v); }

  document.querySelectorAll('[data-toggle-password]').forEach(function(btn){
    btn.addEventListener('click', function(){
      const id = btn.getAttribute('data-toggle-password');
      const input = document.getElementById(id);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  document.querySelectorAll('[data-social-login]').forEach(function(btn){
    btn.addEventListener('click', function(){
      const provider = btn.getAttribute('data-social-login');
      const note = document.getElementById('social-login-note');
      if (note) note.textContent = provider + ' sign-in is not connected in this frontend demo. Please use the email form.';
    });
  });

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function(e){
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const err = document.getElementById('login-error');
      setError(err, '');
      if (!email) return setError(err, 'Please enter your email address.');
      if (!validEmail(email)) return setError(err, 'Please enter a valid email address.');
      if (!password) return setError(err, 'Please enter your password.');
      const user = G.findUserByEmail(email);
      if (!user || user.password !== password) {
        return setError(err, 'Incorrect email or password. If you do not have a demo account, please sign up.');
      }
      G.setSession({ name: user.name, email: user.email, phone: user.phone || '' });
      window.location.href = './trip.html';
    });
  }

  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', function(e){
      e.preventDefault();
      const name = document.getElementById('signup-name').value.trim();
      const email = document.getElementById('signup-email').value.trim();
      const phone = document.getElementById('signup-phone').value.trim();
      const password = document.getElementById('signup-password').value;
      const confirm = document.getElementById('signup-confirm').value;
      const terms = document.getElementById('signup-terms').checked;
      const err = document.getElementById('signup-error');
      setError(err, '');
      if (!name) return setError(err, 'Please enter your full name.');
      if (!email || !validEmail(email)) return setError(err, 'Please enter a valid email address.');
      if (!phone || !validPhone(phone)) return setError(err, 'Please enter a valid phone number.');
      if (!password || password.length < 8) return setError(err, 'Password must be at least 8 characters.');
      if (password !== confirm) return setError(err, 'Passwords do not match.');
      if (!terms) return setError(err, 'Please agree to the demo Terms and Privacy Policy.');
      if (G.findUserByEmail(email)) return setError(err, 'An account with this email already exists. Please log in.');
      G.saveUser({ id: G.uid('usr'), name, email, phone, password, createdAt: new Date().toISOString() });
      G.setSession({ name, email, phone });
      window.location.href = './trip.html';
    });
  }
})();
