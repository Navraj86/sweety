import { useEffect, useId, useRef, useState } from 'react';
import { drawGlassMap } from '../lib/glassMap.js';

// Only Chromium can run an SVG filter on what lies behind an element. Others accept
// the CSS but draw nothing, so this has to ask for the browser and not the feature.
// Phones get the blur too: the rim is hard to see there and costs battery.
const canRefract =
  'chrome' in window && Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);

// Red bends most and blue least, which splits the light into colour at the rim.
const CHANNELS = [
  { name: 'red', spread: 1, matrix: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { name: 'green', spread: 0.88, matrix: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { name: 'blue', spread: 0.76, matrix: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' },
];

/**
 * Liquid glass behind the content of its parent, which needs the class "glass".
 * In Chromium the rim bends and splits what is behind it. Elsewhere it is a blur.
 * Turn `refract` off for large moving surfaces, where bending the view is slow.
 */
export function Glass({ refract = true, rim = 22, strength = 70, blur = 3 }) {
  const layer = useRef(null);
  const filterId = useId();
  const [map, setMap] = useState(null);

  useEffect(() => {
    if (!refract || !canRefract) return undefined;
    let timer;
    const draw = () => {
      const { offsetWidth: width, offsetHeight: height } = layer.current;
      if (!width || !height) return;
      const radius = Math.min(
        Number.parseFloat(getComputedStyle(layer.current).borderTopLeftRadius) || 0,
        width / 2,
        height / 2,
      );
      setMap({ width, height, image: drawGlassMap(width, height, Math.max(radius, 1), rim) });
    };
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(draw, 80);
    });
    observer.observe(layer.current);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [refract, rim]);

  return (
    <>
      <span
        ref={layer}
        className="glass-layer"
        aria-hidden="true"
        style={map && { backdropFilter: `url("#${filterId}") saturate(1.35)` }}
      />
      {map && (
        <svg className="svg-definitions" aria-hidden="true">
          <filter
            id={filterId}
            filterUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={map.width}
            height={map.height}
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="view" />
            <feImage
              href={map.image}
              x="0"
              y="0"
              width={map.width}
              height={map.height}
              preserveAspectRatio="none"
              result="map"
            />
            {CHANNELS.map(({ name, spread, matrix }) => [
              <feDisplacementMap
                key={`${name}-bend`}
                in="view"
                in2="map"
                scale={strength * spread}
                xChannelSelector="R"
                yChannelSelector="G"
                result={`${name}-bent`}
              />,
              <feColorMatrix key={name} in={`${name}-bent`} values={matrix} result={name} />,
            ])}
            <feBlend in="red" in2="green" mode="screen" result="red-green" />
            <feBlend in="red-green" in2="blue" mode="screen" />
          </filter>
        </svg>
      )}
    </>
  );
}
