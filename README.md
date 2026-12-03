# NEXORA

A fictional intelligent fintech platform landing page. Vanilla HTML/CSS/JS with Three.js, GSAP + ScrollTrigger and Chart.js. Libraries (Three.js 0.160, GSAP 3.12.5 + ScrollTrigger, Chart.js 4.4.1) load from jsDelivr, so an internet connection is needed. Google Fonts is also remote; system fonts are the fallback.

## Run locally
ES modules need a web server (not `file://`):

    cd nexora
    python3 -m http.server 8080
    # open http://localhost:8080

## Structure
    index.html
    css/style.css, css/responsive.css
    js/main.js        UI: nav, pricing toggle, slider, newsletter, modal
    js/animations.js  GSAP + ScrollTrigger motion, cursor, magnetic buttons
    js/dashboard.js   Chart.js dashboard with 7/30/90 day filters
    js/scene3d.js     Three.js scenes: hero, ecosystem, shield, final CTA
    assets/{images,models,fonts}

All data, testimonials and pricing are fictional. No security certifications are claimed.
