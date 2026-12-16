(function() {
  "use strict";

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /**
   * Apply .scrolled class to the body as the page is scrolled down
   */
  function toggleScrolled() {
    const selectBody = document.querySelector('body');
    const selectHeader = document.querySelector('#header');
    if (!selectHeader.classList.contains('scroll-up-sticky') && !selectHeader.classList.contains('sticky-top') && !selectHeader.classList.contains('fixed-top')) return;
    window.scrollY > 100 ? selectBody.classList.add('scrolled') : selectBody.classList.remove('scrolled');
  }

  document.addEventListener('scroll', toggleScrolled);
  window.addEventListener('load', toggleScrolled);

  /**
   * Mobile nav toggle
   */
  const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

  function mobileNavToogle() {
    document.querySelector('body').classList.toggle('mobile-nav-active');
    const expanded = document.body.classList.contains('mobile-nav-active');
    const mobileNavIcon = mobileNavToggleBtn.querySelector('i');
    mobileNavIcon.classList.toggle('bi-list', !expanded);
    mobileNavIcon.classList.toggle('bi-x', expanded);
    mobileNavToggleBtn.setAttribute('aria-expanded', String(expanded));
    mobileNavToggleBtn.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
  }
  if (mobileNavToggleBtn) {
    mobileNavToggleBtn.addEventListener('click', mobileNavToogle);
  }

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.mobile-nav-active')) {
        mobileNavToogle();
      }
    });

  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
    navmenu.addEventListener('click', function(e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * Preloader
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove();
    });
  }

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  scrollTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: reducedMotion.matches ? 'instant' : 'smooth'
    });
  });

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  const pageMotion = document.querySelectorAll('[data-home-motion], [data-page-motion]');
  if (pageMotion.length && !reducedMotion.matches && 'IntersectionObserver' in window) {
    const motionObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('is-in-view');
        observer.unobserve(target);
      });
    }, { threshold: .2 });

    pageMotion.forEach(element => motionObserver.observe(element));
  }

  const flowDiagram = document.querySelector('.twg-flow[data-home-motion]');
  flowDiagram?.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;

    flowDiagram.classList.remove('is-in-view');
    // Flush the class removal so the CSS animations restart when it is restored.
    void flowDiagram.offsetWidth;
    flowDiagram.classList.add('is-in-view');
  });

  const pageLight = document.querySelector('.twg-page-light');
  const hero = flowDiagram?.closest('.twg-hero');
  if (pageLight) {
    let lightFrame;
    let mousePosition;

    function clearPointerLight() {
      mousePosition = undefined;
      cancelAnimationFrame(lightFrame);
      hero?.classList.remove('has-pointer-light');
      pageLight.classList.remove('is-visible');
    }

    function updatePointerLight() {
      if (!mousePosition || reducedMotion.matches) return;
      cancelAnimationFrame(lightFrame);
      lightFrame = requestAnimationFrame(() => {
        const { x, y } = mousePosition;
        const target = document.elementFromPoint(x, y);
        const heroBounds = hero?.getBoundingClientRect();
        const overHero = Boolean(hero?.contains(target));

        hero?.classList.toggle('has-pointer-light', overHero);
        pageLight.classList.toggle('is-visible', Boolean(target) && !overHero);

        if (!overHero) {
          const header = target?.closest('#header');
          const lightTop = heroBounds && y >= heroBounds.bottom ? Math.max(0, heroBounds.bottom) : 0;
          const lightBottom = heroBounds && y < heroBounds.bottom && header
            ? Math.max(0, window.innerHeight - header.getBoundingClientRect().bottom) : 0;
          pageLight.style.setProperty('--page-light-x', `${x}px`);
          pageLight.style.setProperty('--page-light-y', `${y}px`);
          pageLight.style.setProperty('--page-light-top', `${lightTop}px`);
          pageLight.style.setProperty('--page-light-bottom', `${lightBottom}px`);
          return;
        }

        const diagramBounds = flowDiagram.getBoundingClientRect();
        const heroX = x - heroBounds.left;
        const heroY = y - heroBounds.top;
        const diagramX = Math.max(0, Math.min(diagramBounds.width, x - diagramBounds.left));
        const diagramY = Math.max(0, Math.min(diagramBounds.height, y - diagramBounds.top));

        hero.style.setProperty('--hero-light-x', `${heroX}px`);
        hero.style.setProperty('--hero-light-y', `${heroY}px`);
        hero.style.setProperty('--diagram-light-x', `${diagramX}px`);
        hero.style.setProperty('--diagram-light-y', `${diagramY}px`);
        hero.style.setProperty('--hero-drift-x', `${(heroX / heroBounds.width - .5) * 8}px`);
        hero.style.setProperty('--hero-drift-y', `${(heroY / heroBounds.height - .5) * 10}px`);
      });
    }

    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reducedMotion.matches) return;

      mousePosition = { x: event.clientX, y: event.clientY };
      updatePointerLight();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', clearPointerLight);
    window.addEventListener('scroll', updatePointerLight, { passive: true });
    window.addEventListener('blur', clearPointerLight);
  }

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  window.addEventListener('load', aosInit);

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  window.addEventListener("load", initSwiper);

  /**
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
  });

  /**
   * Navmenu Scrollspy
   */
  let navmenulinks = document.querySelectorAll('.navmenu a:not(.btn-getstarted)');

  function navmenuScrollspy() {
    navmenulinks.forEach(navmenulink => {
      if (!navmenulink.hash) return;
      let section = document.querySelector(navmenulink.hash);
      if (!section) return;
      let position = window.scrollY + 200;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        document.querySelectorAll('.navmenu a.active').forEach(link => link.classList.remove('active'));
        navmenulink.classList.add('active');
      } else {
        navmenulink.classList.remove('active');
      }
    })
  }
  window.addEventListener('load', navmenuScrollspy);
  document.addEventListener('scroll', navmenuScrollspy);

})();
