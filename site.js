const header = document.querySelector('.header');
const menu = header.querySelector('.menu');
const nav = header.querySelector('nav');
const links = [...nav.querySelectorAll('a')];

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open) links[0].focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));

const slides = [...document.querySelectorAll('.photo')];
const controls = document.querySelector('.controls');
const [previous, next] = controls.querySelectorAll('button');
const counter = controls.querySelector('.count');
let active = 0;

function changeSlide(step) {
  slides[active].classList.remove('current');
  active = (active + step + slides.length) % slides.length;
  const photo = slides[active];
  photo.classList.add('current');
  counter.querySelector('b').textContent = String(active + 1).padStart(2, '0');
  counter.style.setProperty('--offset', active * 100 + '%');
  document.getElementById('slide-name').textContent =
    photo.dataset.name + ', foto ' + (active + 1) + ' de ' + slides.length;
}
previous.addEventListener('click', () => changeSlide(-1));
next.addEventListener('click', () => changeSlide(1));
controls.hidden = false;

const photos = document.querySelector('.photos');
let startX;
photos.addEventListener('pointerdown', event => { startX = event.clientX; });
photos.addEventListener('pointerup', event => {
  if (Math.abs(event.clientX - startX) > 50) changeSlide(event.clientX > startX ? -1 : 1);
});

if ('IntersectionObserver' in window) {
  const sections = [...document.querySelectorAll('main > section')];
  const floating = document.querySelector('.float');
  let navigation, collision;

  function watchLayout() {
    navigation?.disconnect();
    collision?.disconnect();
    const top = header.offsetHeight + 8;
    const bottom = Math.max(0, innerHeight - top - 2);
    navigation = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const index = sections.indexOf(entry.target);
        links.forEach(link => link.removeAttribute('aria-current'));
        links[index].setAttribute('aria-current', 'location');
      }
    }, {rootMargin: `-${top}px 0px -${bottom}px 0px`});
    sections.forEach(section => navigation.observe(section));

    // Libera o canto inferior quando o atalho cobrir outro link ou um horário.
    floating.hidden = false;
    const box = floating.getBoundingClientRect();
    const covered = new Set();
    const margin = [box.top, innerWidth - box.right, innerHeight - box.bottom, box.left]
      .map(distance => Math.round(4 - distance) + 'px').join(' ');
    collision = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) covered.add(entry.target);
        else covered.delete(entry.target);
      }
      floating.hidden = covered.size > 0;
    }, {rootMargin: margin});
    document.querySelectorAll('main a, footer a, td, .card p, .extras p, address')
      .forEach(element => collision.observe(element));
  }
  watchLayout();
  window.addEventListener('resize', watchLayout);

  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('enter');
        reveal.unobserve(entry.target);
      }
    }, {rootMargin: '0px 0px 40px'});
    document.querySelectorAll('[data-reveal]').forEach(block => reveal.observe(block));
  }
}
