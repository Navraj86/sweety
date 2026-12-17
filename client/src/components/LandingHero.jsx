import { useRef } from 'react';
import { Link } from 'react-router';
import limes from '../assets/lime.webp';
import orangeHalf from '../assets/orange-half.webp';
import yellows from '../assets/yellow-pair.webp';
import { gsap, prefersReducedMotion, riseByLine, useGSAP } from '../lib/motion.js';
import { Demo } from './Demo.jsx';
import { Logo } from './Logo.jsx';

let introHasPlayed = false; // once per visit, not on every return to this page

export function LandingHero({ user }) {
  const hero = useRef(null);

  useGSAP(
    (_, contextSafe) => {
      if (prefersReducedMotion()) return undefined;
      moveCameraOnScroll(hero.current);

      const followPointer = contextSafe(() => addPointerParallax(hero.current));
      if (introHasPlayed || window.scrollY > 0) return followPointer();

      // Hold the content back until the photo can fill the first frame.
      let stopFollowing;
      let isUnmounted = false;
      gsap.set('.hero-copy, .hero-stage', { autoAlpha: 0 });
      const play = contextSafe(() => {
        if (isUnmounted) return;
        playIntro(hero.current).eventCallback('onComplete', () => {
          introHasPlayed = true;
          stopFollowing = followPointer();
        });
      });
      const isReady = hero.current.querySelector('.fruit-half img').decode();
      const tooSlow = new Promise((resolve) => setTimeout(resolve, 1500));
      Promise.race([isReady, tooSlow]).then(play, play);

      return () => {
        isUnmounted = true;
        stopFollowing?.();
      };
    },
    { scope: hero },
  );

  return (
    <div className="hero" ref={hero}>
      <header className="hero-nav">
        <Logo />
        <nav aria-label="Account">
          <Link className="button button-on-green" to={user ? '/log' : '/login'}>
            {user ? 'Open your log' : 'Log in'}
          </Link>
        </nav>
      </header>

      <div className="hero-copy">
        <h1>Four readings a day, one clear picture</h1>
        <div className="hero-aside">
          <p>
            Sweety keeps your morning and after-meal glucose readings together, and turns them
            into daily and monthly reports you can read at a glance.
          </p>
          <Link className="button button-rind" to={user ? '/log' : '/register'}>
            {user ? 'Open your log' : 'Start your log'}
          </Link>
        </div>
      </div>

      {/* The wrappers move with the scroll camera, what is inside them with the intro. */}
      <div className="hero-stage">
        <div className="fruit fruit-yellow">
          <img src={yellows} alt="" width="683" height="548" />
        </div>
        <div className="demo-camera">
          <Demo />
        </div>
        <div className="fruit fruit-half">
          <img src={orangeHalf} alt="" width="2049" height="2121" fetchPriority="high" />
        </div>
        <div className="fruit fruit-lime">
          <img src={limes} alt="" width="973" height="545" />
        </div>
      </div>
    </div>
  );
}

/** Opens inside the orange, then pulls back until it is one fruit beside the log. */
function playIntro(hero) {
  const photo = hero.querySelector('.fruit-half img');
  const box = photo.getBoundingClientRect();
  const closeUp = (Math.hypot(window.innerWidth, window.innerHeight) / box.width) * 1.3;

  gsap.set('.hero-copy, .hero-stage', { autoAlpha: 1 });
  riseByLine(hero.querySelector('h1'), { delay: 0.85 });

  return gsap
    .timeline()
    .fromTo(
      photo,
      {
        x: window.innerWidth / 2 - (box.left + box.width / 2),
        y: window.innerHeight / 2 - (box.top + box.height / 2),
        scale: closeUp,
        rotation: -120,
      },
      { x: 0, y: 0, scale: 1, rotation: 0, duration: 1.9, ease: 'expo.inOut' },
    )
    .from('.hero-aside > *', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 1.15)
    .from('.demo', { y: 160, autoAlpha: 0, duration: 1.1 }, 0.95)
    .from('.fruit-yellow img', { y: 160, rotation: -12, duration: 1.3 }, 1.05)
    .from('.fruit-lime img', { xPercent: 55, rotation: 24, duration: 1.3 }, 0.95);
}

/** Scrolling dollies towards the log. The nearer a fruit is, the faster it passes. */
function moveCameraOnScroll(hero) {
  const stage = hero.querySelector('.hero-stage');

  gsap.fromTo(
    '.demo-camera',
    { transformPerspective: 1400, rotationX: 9, scale: 0.94, transformOrigin: '50% 0%' },
    {
      rotationX: 0,
      scale: 1,
      ease: 'none',
      scrollTrigger: { trigger: stage, start: 'top 80%', end: 'top 25%', scrub: 0.6 },
    },
  );

  const layers = [
    ['.fruit-half', { y: -120, rotation: 60 }],
    ['.fruit-lime', { y: -110, rotation: -7 }],
    ['.fruit-yellow', { y: 60, rotation: 6 }],
  ];
  layers.forEach(([layer, travel]) => {
    gsap.to(layer, {
      ...travel,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.8 },
    });
  });
}

/** A mouse shifts the view a little, near fruit more than far fruit. */
function addPointerParallax(hero) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

  const layers = [
    ['.fruit-half img', 26],
    ['.fruit-lime img', 18],
    ['.fruit-yellow img', -12],
  ].map(([layer, depth]) => ({
    depth,
    x: gsap.quickTo(layer, 'x', { duration: 0.9 }),
    y: gsap.quickTo(layer, 'y', { duration: 0.9 }),
  }));

  function follow(event) {
    const x = 0.5 - event.clientX / window.innerWidth;
    const y = 0.5 - event.clientY / window.innerHeight;
    layers.forEach((layer) => {
      layer.x(x * layer.depth);
      layer.y(y * layer.depth);
    });
  }
  hero.addEventListener('pointermove', follow);
  return () => hero.removeEventListener('pointermove', follow);
}
