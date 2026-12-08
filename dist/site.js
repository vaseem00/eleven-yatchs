'use strict';

const charter = document.getElementById('package');
const date = document.getElementById('date');
const guests = document.getElementById('guests');
const note = document.getElementById('message');
const form = document.getElementById('booking-form');
const preview = document.getElementById('enquiry-preview');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function enquiryText() {
  const lines = ['Hello Eleven Yachts, I’d like to enquire about a private charter in Dubai.', 'Preferred charter: ' + charter.value];
  if (date.value) lines.push('Preferred date: ' + date.value);
  if (guests.value) lines.push('Guests: ' + guests.value);
  if (note.value.trim()) lines.push(note.value.trim());
  return lines.join('\n');
}

function refreshPreview() {
  preview.textContent = enquiryText();
}

const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Dubai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(part => [part.type,part.value]));
date.min = [parts.year,parts.month,parts.day].join('-');
form.addEventListener('input', refreshPreview);
form.addEventListener('change', refreshPreview);
form.addEventListener('submit', event => {
  event.preventDefault();
  window.location.assign('https://wa.me/971559424619?text=' + encodeURIComponent(enquiryText()));
});
preview.closest('details').hidden = false;
refreshPreview();

const routes = [
  { title:'Marina & Bluewaters', hours:2, stops:['Dubai Marina','Marina skyline','Bluewaters'], copy:'A shorter introduction to Dubai from the water, with skyline views along the way.' },
  { title:'Sunset at the Palm', hours:3, stops:['Dubai Marina','Palm Jumeirah','Outer crescent'], copy:'A late-afternoon charter for views of the Palm as the light changes. Ask about timing for your date.' },
  { title:'Coast & swim', hours:4, stops:['Dubai Marina','Dubai coast','Optional anchorage'], copy:'More time along the coast or at anchor. Swimming is subject to sea conditions and the captain’s approval.' }
];
const routeButtons = Array.from(document.querySelectorAll('[data-route]'));
function showRoute(index) {
  const route = routes[index];
  document.getElementById('route-title').textContent = route.title;
  document.getElementById('route-duration').textContent = 'Suggested duration / ' + route.hours + ' hours';
  document.getElementById('route-description').textContent = route.copy;
  document.getElementById('route-stops').replaceChildren(...route.stops.map(stop => {
    const li = document.createElement('li');
    li.textContent = stop;
    return li;
  }));
  routeButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
}
routeButtons.forEach((button, index) => button.addEventListener('click', () => showRoute(index)));
document.getElementById('route-guide').hidden = false;
document.querySelectorAll('[data-select]').forEach(link => {
  link.addEventListener('click', () => {
    charter.value = link.dataset.select;
    const index = routes.findIndex(route => route.title === charter.value);
    if (index >= 0) showRoute(index);
    refreshPreview();
  });
});

const photos = [
  {key:'saloon', label:'Saloon', alt:'Cream sofas and a polished wood table inside the yacht saloon'},
  {key:'deck', label:'Aft deck', alt:'Cushioned aft deck seating above a teak floor'},
  {key:'cabin', label:'Cabin', alt:'A double cabin surrounded by warm timber panelling'}
];
let photoIndex = 0;
const photo = document.getElementById('aboard-photo');
const photoButtons = Array.from(document.querySelectorAll('[data-photo]'));
const photoCaption = document.getElementById('photo-caption');
document.querySelector('.gallery-bar').hidden = false;
function showPhoto(index) {
  const item = photos[index];
  photoIndex = index;
  photo.src = 'assets/' + item.key + '.webp';
  photo.alt = item.alt;
  photoCaption.textContent = '0' + (index + 1) + ' / 03 · ' + item.label;
  photoButtons.forEach((button, n) => button.setAttribute('aria-pressed', String(n === index)));
}
photoButtons.forEach((button, i) => button.addEventListener('click', () => showPhoto(i)));
document.querySelectorAll('[data-photo-step]').forEach(button => button.addEventListener('click', () => {
  showPhoto((photoIndex + Number(button.dataset.photoStep) + photos.length) % photos.length);
}));

if ('IntersectionObserver' in window) {
  const mobileEnquiry = document.querySelector('.mobile-enquiry');
  const hero = document.querySelector('.hero');
  const booking = document.getElementById('enquire');
  function updateFloatingLink() {
    const passedHero = hero.getBoundingClientRect().bottom < 20;
    const beforeBooking = booking.getBoundingClientRect().top > window.innerHeight;
    mobileEnquiry.hidden = !passedHero || !beforeBooking;
  }
  const waypoints = new IntersectionObserver(updateFloatingLink);
  waypoints.observe(hero);
  waypoints.observe(booking);
  mobileEnquiry.addEventListener('click', () => {
    booking.setAttribute('tabindex', '-1');
    booking.focus({preventScroll:true});
  });
  if (typeof Element.prototype.animate === 'function') {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        reveal.unobserve(target);
        if (reducedMotion.matches || target.contains(document.activeElement)) return;
        const animation = target.animate([{opacity:.62, transform:'translateY(14px)'},{opacity:1, transform:'translateY(0)'}], {
          duration:480, easing:'cubic-bezier(.22,.68,.25,1)'
        });
        target.addEventListener('focusin', () => animation.finish(), {once:true});
        const respectMotion = event => { if (event.matches && animation.playState === 'running') animation.finish(); };
        reducedMotion.addEventListener?.('change', respectMotion);
        animation.addEventListener('finish', () => reducedMotion.removeEventListener?.('change', respectMotion), {once:true});
      });
    }, {threshold:.12});
    document.querySelectorAll('.section-head, .cards article, .route-guide, .gallery, .aboard-copy, .booking-copy').forEach(el => reveal.observe(el));
  }
}
