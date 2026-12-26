/* Zai Labs — runs first on every page.
   Kept in a file, not inline, so the Content-Security-Policy in .htaccess
   can block every inline script. */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

// Google Analytics 4
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', 'G-Z7P6HMKLRH');

// Remember a visitor's choice to pause the animations
try {
  if (localStorage.getItem('zl-motion') === 'paused') document.documentElement.classList.add('motion-paused');
} catch (e) {}
