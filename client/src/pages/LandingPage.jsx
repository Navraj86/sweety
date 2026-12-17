import { useRef } from 'react';
import { Link } from 'react-router';
import oranges from '../assets/orange-pair.webp';
import { LandingHero } from '../components/LandingHero.jsx';
import { MonthScene } from '../components/MonthScene.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { gsap, prefersReducedMotion, riseByLine, useGSAP } from '../lib/motion.js';

export function LandingPage() {
  const { user } = useAuth();
  return (
    <>
      <LandingHero user={user} />
      <MonthScene />
      <Closing user={user} />
    </>
  );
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
        <Link className="button button-primary" to={user ? '/log' : '/register'}>
          {user ? 'Open your log' : 'Start your log'}
        </Link>
      </div>
      <img src={oranges} alt="" width="1496" height="966" />
    </section>
  );
}
