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
  // Show the inline image immediately, then upgrade without a blank frame.
  large.src = activeGallery.querySelector('.enlarge img').src;
  if (large.src !== item.href) {
    const original = new Image();
    original.src = item.href;
    original.decode().then(() => {
      if (viewer.open && activeGallery.contains(item) && item.hasAttribute('aria-current')) {
        large.src = original.src;
      }
    }).catch(() => {}); // Keep the preview if the original is unavailable.
  }
  large.alt = item.dataset.caption;
}

const pending = new WeakMap();
const preview = item => item.dataset.preview || item.href;

async function selectFigure(gallery, item) {
  pending.set(gallery, item);
  const next = new Image();
  next.src = preview(item);
  try {
    await next.decode();
  } catch {
    next.src = item.href;
    try {
      await next.decode();
    } catch {
      if (pending.get(gallery) === item) pending.delete(gallery);
      return;
    }
  }
  if (pending.get(gallery) !== item) return;
  pending.delete(gallery);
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
  image.src = next.src;
  gallery.querySelector('figcaption b').textContent = 'Fig. ' + number;
  gallery.querySelector('figcaption span').textContent = caption;
  if (viewer.open && gallery === activeGallery) displayLarge();
}

// Warm only visible galleries, one request at a time per paper.
const connection = navigator.connection;
const canPrefetch = !connection?.saveData && !/2g/.test(connection?.effectiveType);
const observer = canPrefetch && 'IntersectionObserver' in window && new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    observer.unobserve(target);
    warmGallery(target);
  }
});

async function warmGallery(gallery) {
  // Keep background transfers out of the first visible figure's way.
  await gallery.querySelector('.enlarge img').decode().catch(() => {});
  for (const item of gallery.querySelectorAll('.choices a:not([aria-current])')) {
    const rect = gallery.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) {
      observer.observe(gallery);
      return;
    }
    const img = new Image();
    img.fetchPriority = 'low';
    img.src = preview(item);
    await img.decode().catch(() => {}); // Retry on selection.
  }
}

document.querySelectorAll('.gallery').forEach(gallery => {
  const initial = gallery.querySelector('.enlarge img');
  const fallback = () => {
    const original = gallery.querySelector('.enlarge').href;
    if (initial.src !== original) initial.src = original;
  };
  initial.addEventListener('error', fallback);
  if (initial.complete && !initial.naturalWidth) fallback();
  if (observer) observer.observe(gallery);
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
  const index = items.indexOf(pending.get(activeGallery) || activeGallery.querySelector('[aria-current]'));
  selectFigure(activeGallery, items[(index + delta + items.length) % items.length]);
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
