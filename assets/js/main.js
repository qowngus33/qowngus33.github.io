document.getElementById('year').textContent = new Date().getFullYear();

const viewer = document.querySelector('#viewer');
const canvas = viewer.querySelector('.canvas');
const large = canvas.querySelector('img');
const zoom = document.querySelector('#zoom');
let activeGallery;

function setZoom(enabled) {
  large.classList.toggle('zoomed', enabled);
  zoom.textContent = enabled ? 'Zoom out' : 'Zoom in';
  canvas.scrollTo(0, 0);
}

function displayLarge() {
  const item = activeGallery.querySelector('[aria-current]');
  setZoom(false);
  viewer.querySelector('.tools span').textContent = 'Fig. ' + item.dataset.number;
  viewer.querySelector('.tools a').href = item.href;
  viewer.querySelector('p').textContent = item.dataset.caption;
  large.src = item.href;
  large.alt = item.dataset.caption;
}

function selectFigure(gallery, item) {
  const link = gallery.querySelector('.enlarge');
  const image = link.querySelector('img');
  const { number, caption, width, height } = item.dataset;
  gallery.querySelector('[aria-current]').removeAttribute('aria-current');
  item.setAttribute('aria-current', 'true');
  link.href = item.href;
  link.setAttribute('aria-label', 'Enlarge figure ' + number);
  image.width = Number(width);
  image.height = Number(height);
  image.alt = caption;
  image.src = item.href;
  gallery.querySelector('figcaption b').textContent = 'Fig. ' + number;
  gallery.querySelector('figcaption span').textContent = caption;
}

document.querySelectorAll('.gallery').forEach(gallery => {
  gallery.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.matches('.choices a')) {
      event.preventDefault();
      selectFigure(gallery, link);
    } else if (viewer.showModal) {
      event.preventDefault();
      activeGallery = gallery;
      displayLarge();
      viewer.showModal();
    }
  });
});

function step(delta) {
  const items = [...activeGallery.querySelectorAll('.choices a')];
  const index = items.findIndex(item => item.hasAttribute('aria-current'));
  selectFigure(activeGallery, items[(index + delta + items.length) % items.length]);
  displayLarge();
}

viewer.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => step(Number(button.dataset.step)));
});
viewer.addEventListener('keydown', event => {
  if (large.classList.contains('zoomed')) return;
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
});
zoom.onclick = large.onclick = () => setZoom(!large.classList.contains('zoomed'));
viewer.querySelector('[autofocus]').onclick = () => viewer.close();
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
});

// Keep the highlighted navigation link aligned with the visible section.
const menu = [...document.querySelectorAll('header nav a')];
const sections = menu.map(link => document.querySelector(link.hash));
let selectedLink;
let clickedSection;

function updateNavigation() {
  const threshold = Math.min(innerHeight * .22, 155);
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= threshold) index = i;
  });

  // Several destinations can share the same scroll position near the footer.
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    const top = clickedSection?.getBoundingClientRect().top;
    index = top >= 0 && top < innerHeight ? sections.indexOf(clickedSection) : sections.length - 1;
  } else {
    clickedSection = null;
  }

  if (selectedLink === menu[index]) return;
  selectedLink?.removeAttribute('aria-current');
  selectedLink = menu[index];
  selectedLink.setAttribute('aria-current', 'location');
}

function followAnchor() {
  clickedSection = sections.find(section => section.id === location.hash.slice(1));
  updateNavigation();
}

menu.forEach(link => link.addEventListener('click', () => requestAnimationFrame(followAnchor)));
window.addEventListener('hashchange', followAnchor);
window.addEventListener('pageshow', followAnchor);
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
new ResizeObserver(updateNavigation).observe(document.querySelector('main'));
followAnchor();
