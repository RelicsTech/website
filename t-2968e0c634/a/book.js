// Handbook: marks the chapter you are reading; on small screens the chapter list starts closed.
const box = document.querySelector('.side details'), small = matchMedia('(max-width: 899px)');
const fit = () => { box.open = !small.matches; }; fit(); small.addEventListener('change', fit);
const links = [...document.querySelectorAll('.side .jl a')];
links.forEach(a => a.addEventListener('click', () => { if (small.matches) box.open = false; }));
const seen = new IntersectionObserver(list => list.forEach(x => {
  if (x.isIntersecting) links.forEach(a => a.getAttribute('href') === '#' + x.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}), { rootMargin: '-20% 0px -70% 0px' });
document.querySelectorAll('.hs').forEach(s => seen.observe(s));
