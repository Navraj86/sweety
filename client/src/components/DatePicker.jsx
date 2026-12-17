import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSlidingPill } from '../hooks/useSlidingPill.js';
import {
  addDays,
  addMonths,
  formatDate,
  formatFull,
  formatMonth,
  isDate,
  today,
  weekdayOf,
  weeksOfMonth,
} from '../lib/dates.js';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';
import { Glass } from './Glass.jsx';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const EDGE = 12; // px kept free between the calendar and the side of the window

/** A button that shows a date and opens a glass calendar. No date after `max` can be picked. */
export function DatePicker({ label, value, max, onChange }) {
  const picker = useRef(null);
  const trigger = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  const { contextSafe } = useGSAP({ scope: picker });

  const close = contextSafe((delay = 0) => {
    const calendar = picker.current?.querySelector('.calendar');
    if (!calendar) return;
    if (calendar.contains(document.activeElement)) trigger.current.focus();
    if (prefersReducedMotion()) {
      setIsOpen(false);
      return;
    }
    gsap.to(calendar.children, { opacity: 0, duration: 0.16, delay, overwrite: true });
    gsap.to(calendar, {
      scale: 0.9,
      duration: 0.18,
      delay,
      ease: 'power2.in',
      overwrite: true,
      onComplete: () => setIsOpen(false),
    });
  });

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = (event) => {
      if (!picker.current.contains(event.target)) close();
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  const pick = (date) => {
    if (date !== value) onChange(date);
    close(date === value ? 0 : 0.3); // time to see the highlight arrive
  };

  return (
    <div className="date-picker" ref={picker}>
      <button
        ref={trigger}
        type="button"
        className="date-trigger"
        aria-label={`${label}: ${isDate(value) ? formatDate(value) : 'none'}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => (isOpen ? close() : setIsOpen(true))}
      >
        {isDate(value) ? formatDate(value) : 'Pick a date'}
        <CalendarDays size={20} aria-hidden="true" />
      </button>
      {isOpen && <Calendar value={value} max={max} onPick={pick} />}
    </div>
  );
}

function Calendar({ value, max, onPick }) {
  const calendar = useRef(null);
  // The day that the arrow keys move. Its month is the one on screen.
  const [current, setCurrent] = useState(() => (isDate(value) && value <= max ? value : max));
  const moveFocus = useRef(true);
  const month = current.slice(0, 7);
  const grid = useSlidingPill('[aria-selected="true"]', `${month} ${value}`);

  // Under the middle of the button, but never past the side of the window.
  useLayoutEffect(() => {
    const element = calendar.current;
    const button = element.parentElement.getBoundingClientRect();
    const middle = button.left + button.width / 2;
    const half = element.offsetWidth / 2;
    const windowWidth = document.documentElement.clientWidth;
    const left = Math.max(EDGE, Math.min(middle - half, windowWidth - EDGE - 2 * half));
    element.style.left = `${left - button.left}px`;
    element.style.transformOrigin = `${middle - left}px 0`;
  }, []);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    calendar.current.querySelector('[tabindex="0"]').focus({ preventScroll: true });
    calendar.current.scrollIntoView?.({
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [current]);

  // It drops out of the button. Opacity goes on the children, because a see-through
  // parent would switch off their backdrop filter.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(calendar.current, { scaleX: 0.5, scaleY: 0.2, duration: 0.7, ease: 'elastic.out(1, 0.75)' });
      gsap.from(calendar.current.children, { opacity: 0, duration: 0.25, stagger: 0.04 });
      gsap.from('.calendar-day', {
        y: -10,
        scale: 0.5,
        opacity: 0,
        duration: 0.45,
        ease: 'back.out(1.8)',
        stagger: { amount: 0.22 },
        delay: 0.06,
        clearProps: 'all',
      });
    },
    { scope: calendar },
  );

  // Another month slides in from the side it lies on.
  const shownMonth = useRef(month);
  useGSAP(
    () => {
      const direction = Math.sign(month.localeCompare(shownMonth.current));
      shownMonth.current = month;
      if (direction === 0 || prefersReducedMotion()) return;
      gsap.fromTo(
        '.calendar-slide',
        { x: direction * 44, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45, stagger: 0.03, overwrite: true, clearProps: 'all' },
      );
    },
    { scope: calendar, dependencies: [month] },
  );

  const goTo = (date, withFocus) => {
    moveFocus.current = withFocus;
    setCurrent(date > max ? max : date);
  };

  function handleKeyDown(event) {
    const step = event.shiftKey ? 12 : 1;
    const target = {
      ArrowLeft: () => addDays(current, -1),
      ArrowRight: () => addDays(current, 1),
      ArrowUp: () => addDays(current, -7),
      ArrowDown: () => addDays(current, 7),
      Home: () => addDays(current, -weekdayOf(current)),
      End: () => addDays(current, 6 - weekdayOf(current)),
      PageUp: () => addMonths(current, -step),
      PageDown: () => addMonths(current, step),
    }[event.key]?.();
    if (!target) return;
    event.preventDefault();
    goTo(target, true);
  }

  return (
    <div className="calendar glass" role="dialog" aria-label="Choose a date" tabIndex={-1} ref={calendar}>
      <Glass rim={26} strength={90} blur={9} />
      <div className="calendar-header">
        <button
          type="button"
          className="button button-icon"
          aria-label="Previous month"
          onClick={() => goTo(addMonths(current, -1), false)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <p className="calendar-month" aria-live="polite">
          <span className="calendar-slide">{formatMonth(current)}</span>
        </p>
        <button
          type="button"
          className="button button-icon"
          aria-label="Next month"
          disabled={month >= max.slice(0, 7)}
          onClick={() => goTo(addMonths(current, 1), false)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div
        className="calendar-days calendar-slide"
        role="grid"
        aria-label={formatMonth(current)}
        ref={grid}
        onKeyDown={handleKeyDown}
      >
        <span className="pill" aria-hidden="true" />
        {weeksOfMonth(current).map((week, index) => (
          <div key={index} role="row" className="calendar-week">
            {week.map((day, weekday) =>
              day ? (
                <button
                  key={day}
                  type="button"
                  role="gridcell"
                  className="calendar-day"
                  aria-label={formatFull(day)}
                  aria-selected={day === value}
                  aria-current={day === today() ? 'date' : undefined}
                  tabIndex={day === current ? 0 : -1}
                  disabled={day > max}
                  onClick={() => onPick(day)}
                >
                  {Number(day.slice(8))}
                </button>
              ) : (
                <span key={weekday} role="gridcell" />
              ),
            )}
          </div>
        ))}
      </div>

      <button type="button" className="button button-quiet" onClick={() => onPick(max)}>
        Today
      </button>
    </div>
  );
}
