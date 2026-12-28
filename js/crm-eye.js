/* Zai Labs CRM: a Show button on every password box. */
(function () {
  'use strict';
  function eye(input) {
    if (input.dataset.eye) return;
    input.dataset.eye = '1';
    var wrap = document.createElement('div'), b = document.createElement('button');
    wrap.className = 'crm-eye';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    b.type = 'button';
    b.setAttribute('aria-controls', input.id);
    function set(on) {
      input.type = on ? 'text' : 'password';
      b.textContent = on ? 'Hide' : 'Show';
      b.setAttribute('aria-label', (on ? 'Hide ' : 'Show ') + (input.labels[0] ? input.labels[0].textContent : 'password'));
    }
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');
    b.addEventListener('click', function () { set(input.type === 'password'); input.focus(); });
    wrap.appendChild(b);
    set(false);
    // Hidden again before it is sent, so the browser does not remember it as ordinary text
    if (input.form) input.form.addEventListener('submit', function () { set(false); });
  }
  window.ZLEye = eye;
  document.querySelectorAll('input[type="password"]').forEach(eye);
})();
