import { useRef } from 'react';
import { Link } from 'react-router';
import limes from '../assets/lime.webp';
import limesSmall from '../assets/lime-small.webp';
import orangeHalf from '../assets/orange-half.webp';
import orangeHalfSmall from '../assets/orange-half-small.webp';
import yellows from '../assets/yellow-pair.webp';
import { gsap, prefersReducedMotion, riseByLine, useGSAP } from '../lib/motion.js';
import { homeOf, openLabel } from '../lib/roles.js';
import { Glass } from './Glass.jsx';
import { WaveEdge } from './Liquid.jsx';
import { Demo } from './Demo.jsx';
import { Logo } from './Logo.jsx';
import { Sweety } from './Sweety.jsx';

let introHasPlayed = false; // once per visit, not on every return to this page

export function LandingHero({ user }) {
  const hero = useRef(null);

  useGSAP(
    (_, contextSafe) => {
      if (prefersReducedMotion()) return undefined;
      moveCameraOnScroll(hero.current);

      const followPointer = contextSafe(() => addPointerParallax(hero.current));
      if (introHasPlayed || window.scrollY > 0) return followPointer();

      let stopFollowing;
      greet(hero.current).eventCallback('onComplete', () => {
        introHasPlayed = true;
        stopFollowing = followPointer();
      });
      return () => stopFollowing?.();
    },
    { scope: hero },
  );

  return (
    <div className="hero" ref={hero}>
      <header className="hero-nav glass glass-green">
        <Glass />
        <Logo />
        <nav aria-label="Account">
          <Link className="button button-on-green" to={user ? homeOf(user) : '/login'}>
            {user ? openLabel(user) : 'Log in'}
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
          <Link className="button button-rind" to={user ? homeOf(user) : '/register'}>
            {user ? openLabel(user) : 'Start your log'}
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
          <img
            src={orangeHalf}
            srcSet={`${orangeHalfSmall} 480w, ${orangeHalf} 683w`}
            sizes="clamp(15rem, 30vw, 25rem)"
            alt=""
            width="683"
            height="707"
          />
        </div>
        <div className="fruit fruit-lime">
          <img
            src={limes}
            srcSet={`${limesSmall} 640w, ${limes} 973w`}
            sizes="clamp(19rem, 42vw, 36rem)"
            alt=""
            width="973"
            height="545"
          />
        </div>
      </div>
      <WaveEdge />
      <div className="greeter" aria-hidden="true">
        <span className="greeter-ripple" />
        <Sweety size={190} isLively={false} />
      </div>
    </div>
  );
}

/**
 * Sweety drops in, bounces and hops up to become the logo.
 * The page arrives while that happens, so nobody has to wait for it.
 */
function greet(hero) {
  const logo = hero.querySelector('.hero-nav .sweety');
  const greeter = hero.querySelector('.greeter .sweety');
  const from = greeter.getBoundingClientRect();
  const to = logo.getBoundingClientRect();
  const feet = { transformOrigin: '50% 100%' };

  gsap.set(logo, { autoAlpha: 0 });
  gsap.set('.greeter', { autoAlpha: 1 });

  // On a phone the words are simply there, because loading takes longer already.
  const hasRoom = window.innerWidth >= 900;
  if (hasRoom) riseByLine(hero.querySelector('h1'), { delay: 0.45 });

  const intro = gsap.timeline();
  if (hasRoom) {
    intro.from('.hero-aside > *', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.5);
  }
  return intro
    .from(greeter, { y: -from.bottom - 40, duration: 0.5, ease: 'power2.in' }, 0)
    .to(greeter, { scaleY: 0.72, scaleX: 1.22, duration: 0.1, ...feet }, 0.5)
    .fromTo('.greeter-ripple', { scale: 0.3, opacity: 0.7 }, { scale: 3.4, opacity: 0, duration: 1.1 }, '<')
    .to(greeter, { scaleY: 1, scaleX: 1, duration: 0.45, ease: 'elastic.out(1, 0.5)' }, 0.6)
    .to(greeter, { scaleY: 0.8, scaleX: 1.14, duration: 0.14 }, 1.05)
    .to(
      greeter,
      {
        x: to.left + to.width / 2 - (from.left + from.width / 2),
        scaleX: to.width / from.width,
        scaleY: to.height / from.height,
        rotation: -360,
        duration: 0.75,
        ease: 'power2.inOut',
      },
      1.19,
    )
    .to(greeter, { y: to.bottom - from.bottom, duration: 0.75, ease: 'back.in(1.1)' }, '<')
    .set('.greeter', { autoAlpha: 0 }, 1.94)
    .set(logo, { autoAlpha: 1 }, 1.94)
    .fromTo(logo, { scaleY: 0.7, scaleX: 1.2, ...feet }, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' }, 1.94)
    .from('.demo', { y: 180, autoAlpha: 0, duration: 1.1 }, 0.8)
    .from('.fruit-half img', { xPercent: -80, rotation: -170, duration: 1.5 }, 0.9)
    .from('.fruit-lime img', { xPercent: 70, rotation: 30, duration: 1.5 }, 0.9)
    .from('.fruit-yellow img', { y: 180, rotation: -12, duration: 1.2 }, 1);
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

  // The headline sinks away more slowly than the page, as if it were further back.
  gsap.to('.hero-copy', {
    y: 130,
    ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: '+=700', scrub: true },
  });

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
