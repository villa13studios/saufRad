import { useState } from 'react';

const COLORS = [
  '#5187e3',
  '#f2c14e',
  '#ef6b6b',
  '#45b8c0',
  '#a97be0',
  '#f0924c',
  '#5fbf77',
  '#e87bb5',
];

const RADIUS = 100;
const HUB_RADIUS = 10;
const LABEL_END = 88;
const LABEL_MAX_LENGTH = LABEL_END - HUB_RADIUS - 4;
const LABEL_MAX_SIZE = 10;

const SPIN = { turns: 7, duration: 8000 };
const REDUCED_MOTION_SPIN = { turns: 1, duration: 1000 };

// The last segment also touches the first one, so it must not share its color.
function segmentColor(index, count) {
  const repeatsFirstColor =
    index > 0 && index === count - 1 && index % COLORS.length === 0;
  return COLORS[repeatsFirstColor ? COLORS.length / 2 : index % COLORS.length];
}

// Angles are in degrees, clockwise from the top.
function pointAt(angle) {
  const radians = (angle * Math.PI) / 180;
  return `${RADIUS * Math.sin(radians)} ${-RADIUS * Math.cos(radians)}`;
}

// Rough text width in em, generous for capitals and other wide characters.
function estimateWidth(name) {
  return [...name].reduce((width, character) => {
    const isNarrow = /[\p{Ll}\s]/u.test(character) && !/[mw]/.test(character);
    return width + (isNarrow ? 0.62 : 1.05);
  }, 0);
}

// Labels run along the radius and end near the rim. The size is limited by the
// length of the radius and by the segment width where the label starts.
function labelSize(name, segmentAngle) {
  const width = estimateWidth(name);
  const halfAngle = (Math.min(segmentAngle, 180) / 2) * (Math.PI / 180);
  const sine = Math.sin(halfAngle);
  return Math.min(
    LABEL_MAX_SIZE,
    LABEL_MAX_LENGTH / width,
    (2 * LABEL_END * sine) / (0.8 + 2 * width * sine),
  );
}

function Wheel({ entries, onSpinStart, onResult }) {
  const [rotation, setRotation] = useState(0);
  const [duration, setDuration] = useState(0);
  const [winner, setWinner] = useState(null);
  const isSpinning = winner !== null;
  const segmentAngle = 360 / entries.length;

  function spin() {
    if (isSpinning) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const { turns, duration } = reducedMotion ? REDUCED_MOTION_SPIN : SPIN;

    const index = Math.floor(Math.random() * entries.length);
    // Stay away from the segment borders so the result is unambiguous.
    const target = (index + 0.1 + Math.random() * 0.8) * segmentAngle;
    const remaining = (((-target - rotation) % 360) + 360) % 360;

    setRotation(rotation + turns * 360 + remaining);
    setDuration(duration);
    setWinner(entries[index]);
    onSpinStart();
  }

  function handleTransitionEnd() {
    setWinner(null);
    onResult(winner);
  }

  return (
    <div className='wheel-container'>
      <button
        type='button'
        className='wheel'
        aria-label='Spin the wheel'
        aria-disabled={isSpinning}
        onClick={spin}
      >
        <svg
          className='wheel-disc'
          viewBox='-100 -100 200 200'
          aria-hidden='true'
          style={{
            transform: `rotate(${rotation}deg)`,
            transitionDuration: `${duration}ms`,
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {entries.map((entry, index) => {
            const start = index * segmentAngle;
            const end = start + segmentAngle;
            const color = segmentColor(index, entries.length);
            return (
              <g key={entry.id}>
                {entries.length === 1 ? (
                  <circle className='wheel-segment' r={RADIUS} fill={color} />
                ) : (
                  <path
                    className='wheel-segment'
                    d={`M 0 0 L ${pointAt(start)} A ${RADIUS} ${RADIUS} 0 0 1 ${pointAt(end)} Z`}
                    fill={color}
                  />
                )}
                <text
                  className='wheel-label'
                  x={LABEL_END}
                  fontSize={labelSize(entry.name, segmentAngle)}
                  transform={`rotate(${(start + end) / 2 - 90})`}
                >
                  {entry.name}
                </text>
              </g>
            );
          })}
          <circle className='wheel-hub' r={HUB_RADIUS} />
        </svg>
      </button>
      <svg className='wheel-pointer' viewBox='0 0 24 24' aria-hidden='true'>
        <path d='M 2 2 H 22 L 12 22 Z' />
      </svg>
    </div>
  );
}

export default Wheel;
