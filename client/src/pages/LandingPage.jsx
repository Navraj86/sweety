import { lazy, startTransition, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import oranges from '../assets/orange-pair.webp';
import orangesSmall from '../assets/orange-pair-small.webp';
import { LandingHero } from '../components/LandingHero.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { gsap, prefersReducedMotion, riseByLine, useGSAP } from '../lib/motion.js';
import { homeOf, openLabel } from '../lib/roles.js';

const MonthScene = lazy(() => import('../components/MonthScene.jsx'));

export function LandingPage() {
  const { user } = useAuth();
  const isSettled = useIsSettled();
  return (
    <main>
      <LandingHero user={user} />
      {isSettled && (
        <Suspense fallback={null}>
          <MonthScene />
          <Closing user={user} />
        </Suspense>
      )}
    </main>
  );
}

/**
 * True once the browser has shown the hero and has time left. The rest of the page is
 * below the screen, so building it then makes the first view quicker and shifts nothing.
 */
function useIsSettled() {
  const [isSettled, setIsSettled] = useState(false);
  useEffect(() => {
    const settle = () => startTransition(() => setIsSettled(true));
    if (!window.requestIdleCallback) {
      const timer = setTimeout(settle, 200);
      return () => clearTimeout(timer);
    }
    const request = requestIdleCallback(settle, { timeout: 1000 });
    return () => cancelIdleCallback(request);
  }, []);
  return isSettled;
}

function Closing({ user }) {
  const section = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      riseByLine(section.current.querySelector('h2'), {
        scrollTrigger: { trigger: section.current, start: 'top 65%' },
      });
      gsap.from('img', {
        xPercent: 40,
        rotation: 16,
        scale: 1.2,
        ease: 'none',
        scrollTrigger: { trigger: section.current, start: 'top bottom', end: 'top 35%', scrub: 0.8 },
      });
    },
    { scope: section },
  );

  return (
    <section className="closing" ref={section}>
      <div className="closing-copy">
        <h2>Your readings stay yours</h2>
        <p>
          Only your account can open your log. Sweety records and adds up. It does not give
          medical advice, so take the numbers to your doctor.
        </p>
        <Link className="button button-primary" to={user ? homeOf(user) : '/register'}>
          {user ? openLabel(user) : 'Start your log'}
        </Link>
      </div>
      <img
        src={oranges}
        srcSet={`${orangesSmall} 900w, ${oranges} 1496w`}
        sizes="(max-width: 56rem) min(30rem, 100vw), 44rem"
        alt=""
        width="1496"
        height="966"
        loading="lazy"
      />
    </section>
  );
}
