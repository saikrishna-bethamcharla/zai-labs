/* Zai Labs CRM: light or dark. Loaded before the page is drawn, so a dark
   screen never flashes white. The choice is kept in this browser only. */
(function () {
  'use strict';
  var demo = document.getElementById('crmDemo');
  var target = demo || document.documentElement;
  var KEY = demo ? 'zl-crm-demo-theme' : 'zl-crm-theme';
  var device = window.matchMedia('(prefers-color-scheme: dark)');
  var choice = 'light';
  try { choice = localStorage.getItem(KEY) || 'light'; } catch (e) {}
  function apply() { target.dataset.theme = choice === 'dark' || (choice === 'device' && device.matches) ? 'dark' : 'light'; }
  device.addEventListener('change', apply);
  apply();
  window.ZLCRMTheme = {
    get: function () { return choice; },
    set: function (v) {
      choice = v;
      try { localStorage.setItem(KEY, v); } catch (e) {}
      apply();
    }
  };
})();
