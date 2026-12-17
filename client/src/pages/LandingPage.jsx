import { useMemo } from 'react';
import { Link } from 'react-router';
import limes from '../assets/lime.webp';
import orangeHalf from '../assets/orange-half.webp';
import oranges from '../assets/orange-pair.webp';
import yellows from '../assets/yellow-pair.webp';
import { Demo } from '../components/Demo.jsx';
import { MonthChart } from '../components/LazyMonthChart.jsx';
import { Logo } from '../components/Logo.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { sampleReport } from '../lib/sampleData.js';

export function LandingPage() {
  const { user } = useAuth();
  const report = useMemo(sampleReport, []);

  return (
    <>
      <div className="hero">
        <header className="hero-nav">
          <Logo />
          <nav aria-label="Account">
            {user ? (
              <Link className="button button-on-green" to="/log">
                Open your log
              </Link>
            ) : (
              <Link className="button button-on-green" to="/login">
                Log in
              </Link>
            )}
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

        <div className="hero-stage">
          <img className="fruit fruit-yellow" src={yellows} alt="" width="683" height="548" />
          <Demo />
          <img className="fruit fruit-half" src={orangeHalf} alt="" width="683" height="707" />
          <img className="fruit fruit-lime" src={limes} alt="" width="973" height="545" />
        </div>
      </div>

      <section className="reports-intro">
        <div className="reports-copy">
          <h2>See the month, not just the moment</h2>
          <p>
            Pick a date and Sweety works out your highest, lowest and average reading for it.
          </p>
          <dl>
            <div>
              <dt>Daily</dt>
              <dd>Every reading from the day you pick.</dd>
            </div>
            <div>
              <dt>Month to date</dt>
              <dd>From the 1st up to the day you pick.</dd>
            </div>
            <div>
              <dt>Previous month</dt>
              <dd>The whole month before it, start to finish.</dd>
            </div>
          </dl>
        </div>
        <div className="reports-chart">
          <MonthChart report={report} />
          <p className="reports-note">Sample readings over three weeks.</p>
        </div>
      </section>

      <section className="closing">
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
        <img src={oranges} alt="" width="748" height="483" />
      </section>
    </>
  );
}
