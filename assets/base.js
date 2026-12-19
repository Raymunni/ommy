// Ommy Base: one power-up sequence on load, then short bursts (a beacon blink or a shooting star) every 10 to 18 seconds.
(function () {
  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mods = Array.prototype.slice.call(document.querySelectorAll('.mod'));
  var mast = document.querySelector('.mast');
  var meteor = document.querySelector('.meteor');
  var hero = document.querySelector('.hero');

  function blink() {
    if (!mast) return;
    mast.classList.remove('blink');
    void mast.getBBox();
    mast.classList.add('blink');
  }

  function shoot() {
    if (!meteor || !hero) return;
    var w = hero.clientWidth, h = hero.clientHeight * 0.45;
    var x0 = w * (0.1 + Math.random() * 0.5), y0 = h * Math.random() * 0.4;
    var dx = 260 + Math.random() * 220, dy = dx * (0.35 + Math.random() * 0.25);
    meteor.style.setProperty('--x0', x0 + 'px');
    meteor.style.setProperty('--y0', y0 + 'px');
    meteor.style.setProperty('--x1', (x0 + dx) + 'px');
    meteor.style.setProperty('--y1', (y0 + dy) + 'px');
    meteor.style.setProperty('--r', Math.atan2(dy, dx) + 'rad');
    meteor.classList.remove('go');
    void meteor.offsetWidth;
    meteor.classList.add('go');
  }

  // Hovering or focusing a product chip lights its dome.
  Array.prototype.forEach.call(document.querySelectorAll('.dock a'), function (a) {
    var mod = document.querySelector('.mod[data-mod="' + a.dataset.mod + '"]');
    if (!mod) return;
    var on = function () { mod.classList.add('lit'); };
    var off = function () { mod.classList.remove('lit'); };
    a.addEventListener('mouseenter', on); a.addEventListener('focus', on);
    a.addEventListener('mouseleave', off); a.addEventListener('blur', off);
  });

  if (still) {
    mods.forEach(function (m) { m.classList.add('on'); });
    return;
  }

  
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { root.classList.add('ready'); });
  });
  mods.forEach(function (m, i) {
    setTimeout(function () { m.classList.add('on'); }, 650 + i * 170);
  });
  setTimeout(blink, 650 + mods.length * 170 + 150);

  var turn = 0;
  (function next() {
    setTimeout(function () {
      if (!document.hidden) { (turn++ % 2 ? blink : shoot)(); }
      next();
    }, 10000 + Math.random() * 8000);
  })();
})();
