const charter = document.getElementById('package');
document.querySelectorAll('[data-select]').forEach(link => {
  link.addEventListener('click', () => { charter.value = link.dataset.select; });
});
const descriptions = {
  saloon: 'Cream sofas and a polished wood table inside the yacht saloon',
  deck: 'Cushioned aft deck seating above a teak floor',
  cabin: 'A double cabin surrounded by warm timber panelling'
};
const photo = document.getElementById('aboard-photo');
const switches = document.querySelectorAll('[data-photo]');
switches.forEach(button => {
  button.addEventListener('click', () => {
    const key = button.dataset.photo;
    photo.src = 'assets/' + key + '.webp';
    photo.alt = descriptions[key];
    switches.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  });
});
const date = document.getElementById('date');
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Dubai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(part => [part.type,part.value]));
date.min = [parts.year,parts.month,parts.day].join('-');
document.getElementById('booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const guests = document.getElementById('guests').value;
  const message = document.getElementById('message').value.trim();
  const lines = ['Hello Eleven Yachts, I’d like to enquire about a private charter in Dubai.', 'Preferred charter: ' + charter.value];
  if (date.value) lines.push('Preferred date: ' + date.value);
  if (guests) lines.push('Guests: ' + guests);
  if (message) lines.push(message);
  window.location.assign('https://wa.me/971559424619?text=' + encodeURIComponent(lines.join('\n')));
});
