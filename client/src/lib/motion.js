import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Every animation imports GSAP from here, so the plugins are registered once.
gsap.registerPlugin(useGSAP, DrawSVGPlugin, ScrollTrigger, SplitText);
gsap.defaults({ ease: 'power3.out', duration: 0.6 });

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** True when the user asked their system for less motion. Nothing then animates. */
export const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;

/**
 * Splits a heading into lines that rise from behind their own baseline.
 * `vars` go to the tween, so it can take a delay or a scrollTrigger.
 */
export function riseByLine(element, vars) {
  return SplitText.create(element, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true, // splits again once the web font has loaded
    onSplit: (split) =>
      gsap.from(split.lines, {
        yPercent: 115,
        duration: 1,
        ease: 'power4.out',
        stagger: 0.09,
        ...vars,
      }),
  });
}
