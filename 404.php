<?php
/* Zai Labs — 404 page.
   GoDaddy ignores ErrorDocument in .htaccess on this plan, so .htaccess
   rewrites missing URLs to this file, and this file sets the real status. */
http_response_code(404);
header('Content-Type: text/html; charset=UTF-8');
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Page not found — Zai Labs</title>
  <meta name="description" content="That page does not exist. Browse Zai Labs — AI films, software, branding and digital marketing.">
  <meta name="robots" content="noindex, follow">
  <meta name="theme-color" content="#02040a">
  <script src="/js/head.js?v=20270103"></script>
  <!-- Google Analytics 4 -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-Z7P6HMKLRH"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="icon" href="/assets/favicon-32.png" sizes="32x32">
  <link rel="icon" href="/assets/favicon-96.png" sizes="96x96">
  <link rel="icon" href="/assets/icon-192.png" sizes="192x192">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Zai Labs">
  <meta property="og:locale" content="en_IN">
  <meta property="og:url" content="https://zailabs.co.in/404.php">
  <meta property="og:title" content="Page not found — Zai Labs">
  <meta property="og:description" content="That page does not exist. Browse Zai Labs — AI films, software, branding and digital marketing.">
  <meta property="og:image" content="https://zailabs.co.in/assets/og-image.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Zai Labs — AI, Technology, Creativity, Media">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Page not found — Zai Labs">
  <meta name="twitter:description" content="That page does not exist. Browse Zai Labs — AI films, software, branding and digital marketing.">
  <meta name="twitter:image" content="https://zailabs.co.in/assets/og-image.jpg">
  <link rel="stylesheet" href="/css/styles.css?v=20270103">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="noise" aria-hidden="true"></div>

  <header class="header scrolled" id="header">
    <div class="container header-inner">
      <a href="/" class="logo" aria-label="Zai Labs Home">
        <img src="/assets/logo.webp" alt="Zai Labs" class="logo-mark" width="32" height="32">
        <span class="logo-text">ZAI&nbsp;LABS</span>
      </a>
            <nav class="nav-desktop" aria-label="Main">
        <a href="/">Home</a>
        <a href="/about.html">About</a>
        <a href="/services.html">Services</a>
        <a href="/projects.html">Projects</a>
        <a href="/ai-innovation.html">AI Innovation</a>
        <a href="/contact.html">Contact</a>
      </nav>
      <a href="/contact.html" class="btn btn-cta">Start a Project</a>
      <button class="nav-toggle" id="navToggle" aria-controls="navMobile" aria-label="Menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>
        <div class="nav-mobile" id="navMobile" aria-hidden="true">
      <a href="/">Home</a>
      <a href="/about.html">About</a>
      <a href="/services.html">Services</a>
      <a href="/projects.html">Projects</a>
      <a href="/ai-innovation.html">AI Innovation</a>
      <a href="/contact.html">Contact</a>
      <a href="/contact.html" class="btn btn-primary">Start a Project</a>
    </div>
  </header>

  <main id="main" tabindex="-1">
  <section class="page-hero">
    <div class="container">
      <p class="eyebrow reveal">Error 404</p>
      <h1 class="reveal">This Page Went<br><span class="gradient-text">Off Script</span></h1>
      <p class="page-sub reveal">The link is broken or the page has moved. Everything else is exactly where you left it.</p>
      <div class="cta-actions reveal" style="justify-content:flex-start;margin-top:2rem">
        <a href="/" class="btn btn-primary">Back to Home</a>
        <a href="/contact.html" class="btn btn-secondary">Contact Us</a>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
    <h2 class="sr-only">Popular pages</h2>
      <div class="services-grid">
        <article class="service-card glass reveal">
          <div class="service-num">01</div>
          <h3><a href="/services.html">Services</a></h3>
          <ul>
            <li>AI solutions and automation</li>
            <li>Software, apps and websites</li>
            <li>Films, motion and branding</li>
          </ul>
          <div class="service-glow"></div>
        </article>
        <article class="service-card glass reveal">
          <div class="service-num">02</div>
          <h3><a href="/projects.html">Projects</a></h3>
          <ul>
            <li>Selected studio work</li>
            <li>Films and platforms</li>
            <li>Brand systems</li>
          </ul>
          <div class="service-glow"></div>
        </article>
        <article class="service-card glass reveal">
          <div class="service-num">03</div>
          <h3><a href="/about.html">About</a></h3>
          <ul>
            <li>How the studio works</li>
            <li>Founded by Kishore Varma Rudhraraju</li>
            <li>Based in Hyderabad, India</li>
          </ul>
          <div class="service-glow"></div>
        </article>
      </div>
    </div>
  </section>
  </main>

  <footer class="footer">
    <div class="container">
      <div class="footer-top">
        <div class="footer-col footer-brand">
          <a href="index.html" class="logo">
            <img src="assets/logo-mark.png" alt="" class="logo-mark" width="30" height="26">
            <span class="logo-text">ZAI&nbsp;LABS</span>
          </a>
          <p>Innovating Tomorrow</p>
          <div class="footer-social">
            <a href="https://www.instagram.com/zailabsmedia/" target="_blank" rel="noopener" aria-label="Zai Labs on Instagram" title="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></a>
            <a href="https://www.youtube.com/@Zailabsmedia" target="_blank" rel="noopener" aria-label="Zai Labs on YouTube" title="YouTube"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 17a24.1 24.1 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.1 24.1 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17"></path><path d="m10 15 5-3-5-3z"></path></svg></a>
            <a href="https://www.facebook.com/profile.php?id=61588775425883" target="_blank" rel="noopener" aria-label="Zai Labs on Facebook" title="Facebook"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></a>
            <a href="https://wa.me/917895367999?text=Hi%20Zai%20Labs%2C%20I%20found%20you%20on%20your%20website." target="_blank" rel="noopener" aria-label="Chat with Zai Labs on WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.347-.497.115-.198.057-.371-.03-.52-.086-.148-.658-1.586-.902-2.166-.24-.579-.485-.5-.664-.5-.174 0-.372-.025-.57-.025-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"></path></svg></a>
          </div>
        </div>

        <div class="footer-col">
          <span class="footer-head">Navigate</span>
          <nav class="footer-nav" aria-label="Footer">
            <a href="index.html">Home</a>
            <a href="about.html">About</a>
            <a href="services.html">Services</a>
            <a href="projects.html">Projects</a>
            <a href="ai-innovation.html">AI Innovation</a>
            <a href="contact.html">Contact</a>
          </nav>
        </div>

        <div class="footer-col">
          <span class="footer-head">What we do</span>
          <nav class="footer-nav" aria-label="Services">
            <a href="/ai-solutions.html">AI Solutions</a>
            <a href="/software-development.html">Software &amp; Apps</a>
            <a href="/website-development.html">Websites</a>
            <a href="projects.html">Films &amp; Commercials</a>
            <a href="/digital-marketing.html">Digital Marketing</a>
          </nav>
        </div>

        <div class="footer-col">
          <span class="footer-head">Get in touch</span>
          <ul class="footer-contact">
            <li><a href="mailto:zailabsmedia@gmail.com">zailabsmedia@gmail.com</a></li>
            <li><a href="tel:+917895367999">+91 78953 67999</a></li>
            <li>#401, Ayyappa Towers, PH-VI,<br>HIG Plot No. 163, 164, 165,<br>KPHB, Kukatpally,<br>Hyderabad, Telangana – 500072, India</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© 2026 Zai Labs Private Limited · Hyderabad, India · All rights reserved.<br>CIN U62013TS2026PTC218803</p>
        <p><a href="/privacy.html">Privacy policy</a></p>
        <p>Founded by Kishore Varma Rudhraraju</p>
      </div>
    </div>
  </footer>

  <script src="/js/main.js?v=20270103"></script>
  <script src="/js/enquiry.js?v=20270103"></script>
  <script src="/js/assistant.js?v=20270103"></script>
</body>
</html>
