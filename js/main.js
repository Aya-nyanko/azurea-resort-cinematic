(() => {
  const main = document.querySelector('main');
  const stage = main.querySelector('.stage');
  const poster = stage.querySelector('.poster');
  const context = stage.querySelector('canvas').getContext('2d');
  const explore = stage.querySelector('.explore');
  const back = stage.querySelector('.return');
  const chapter = stage.querySelector('.chapter');
  const links = [...stage.querySelectorAll('nav a')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!context || !window.gsap || !window.ScrollTrigger || !window.createResortExperience) return;

  gsap.registerPlugin(ScrollTrigger);
  const stops = { '#suite': 0, '#terrace': .45, '#ocean': .52, '#architecture': .79 };
  let dispose;

  function enable() {
    // Keep the travel distance stable through rotation and browser toolbar changes.
    const travel = gsap.utils.clamp(5400, 11600, Math.round(stage.clientHeight * 9.1));
    main.style.setProperty('--travel', travel + 'px');
    main.classList.add('immersive');
    const experience = createResortExperience(stage, context);
    let current = -1;
    let lastOpening;
    let started = false;

    function render({ progress }) {
      const opening = Math.max(0, 1 - progress / .06);
      if (opening !== lastOpening) {
        lastOpening = opening;
        stage.style.setProperty('--opening', opening);
        explore.style.opacity = opening;
        explore.hidden = opening === 0;
        stage.classList.toggle('touring', opening === 0);
      }
      back.hidden = progress < .98;
      const index = progress < .06 ? 0 : progress < .485 ? 1 : progress < .765 ? 2 : 3;
      if (index !== current) {
        current = index;
        chapter.querySelector('span').textContent = '0' + (index + 1);
        chapter.querySelector('p').textContent = links[index].ariaLabel;
        for (const link of links) link.removeAttribute('aria-current');
        links[index].setAttribute('aria-current', 'step');
      }
      if (started || progress > 0) experience.update(progress);
    }

    const trigger = ScrollTrigger.create({
      trigger: main, start: 'top top', end: 'bottom bottom',
      onUpdate: render, onRefresh: render
    });
    const resize = new ResizeObserver(() => {
      experience.resize();
      ScrollTrigger.refresh();
    });
    resize.observe(stage);
    function start() {
      started = true;
      render(trigger);
    }
    if (poster.complete) start();
    else {
      poster.addEventListener('load', start);
      poster.addEventListener('error', start);
    }

    function jump(event) {
      const link = event.target.closest('a');
      if (!link || !(link.hash in stops) || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      const target = link === explore ? .155 : stops[link.hash];
      window.scrollTo({ top: trigger.end * target, behavior: 'smooth' });
    }
    stage.addEventListener('click', jump);
    if (location.hash in stops) window.scrollTo(0, trigger.end * stops[location.hash]);

    return () => {
      resize.disconnect();
      trigger.kill();
      experience.destroy();
      stage.removeEventListener('click', jump);
      poster.removeEventListener('load', start);
      poster.removeEventListener('error', start);
      stage.style.removeProperty('--opening');
      explore.style.removeProperty('opacity');
      explore.hidden = false;
      back.hidden = true;
      stage.classList.remove('touring');
      main.classList.remove('immersive');
      main.style.removeProperty('--travel');
    };
  }

  function applyPreference() {
    if (dispose) dispose();
    dispose = reduced.matches ? null : enable();
  }
  reduced.addEventListener('change', applyPreference);
  applyPreference();
})();
