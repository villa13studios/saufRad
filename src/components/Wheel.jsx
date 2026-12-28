import { useEffect, useRef, useState } from 'react';
import { announceResult, prepareFeedback, tick } from '../feedback';
import { arrangeColors } from '../segmentColors';

const RADIUS = 100;
const HUB_RADIUS = 10;
const LABEL_END = 88;
const LABEL_MAX_LENGTH = LABEL_END - HUB_RADIUS - 4;
const LABEL_MAX_SIZE = 10;

const SPIN = { turns: 7, duration: 8000 };
const REDUCED_MOTION_SPIN = { turns: 1, duration: 1000 };

// The wheel never stops closer to a border than this share of a segment. That
// keeps the result unambiguous and lets the pointer swing back before the stop.
const BORDER_MARGIN = 0.12;

// The pointer hangs from a pivot above the rim, see .wheel-pointer in App.css.
const POINTER_TIP_RADIUS = 89.5;
const POINTER_LENGTH = 13.5;
const POINTER_MAX_PUSH = 6;
const POINTER_RETURN_TIME = 50;

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

// Angle of the pointer while a border has dragged its tip along by `push`.
function pointerAngle(push) {
  const radians = (push * Math.PI) / 180;
  const offset = POINTER_TIP_RADIUS * Math.sin(radians);
  return (Math.atan(offset / POINTER_LENGTH) * 180) / Math.PI;
}

// Every segment border catches the pointer, drags its tip along and lets go.
function usePointerFlick(discRef, pointerRef, isActive, segmentAngle) {
  useEffect(() => {
    if (!isActive || segmentAngle === 360 || prefersReducedMotion()) return;

    const pointer = pointerRef.current;
    const discStyle = getComputedStyle(discRef.current);
    const releaseAt = Math.min(POINTER_MAX_PUSH, segmentAngle * 0.1);
    const maxAngle = pointerAngle(releaseAt);

    function readRotation() {
      const { a, b } = new DOMMatrix(discStyle.transform);
      return (Math.atan2(b, a) * 180) / Math.PI + 360;
    }

    let frame;
    let angle = 0;
    let lastRotation = readRotation();
    let lastTime = performance.now();

    function update(time) {
      const rotation = readRotation();
      const elapsed = Math.max(time - lastTime, 0);
      const turned = (rotation - lastRotation + 360) % 360;
      // Rounding can make a resting wheel seem to turn back a tiny bit.
      const moved = turned < 180 ? turned : 0;
      const pastBorder = rotation % segmentAngle;
      const sinceRelease = (rotation - releaseAt) % segmentAngle;
      const wasReleased = sinceRelease < moved;
      const swingBack = (from, duration) =>
        from * Math.exp(-duration / POINTER_RETURN_TIME);

      angle = swingBack(angle, elapsed);
      if (pastBorder < releaseAt) {
        angle = Math.max(angle, pointerAngle(pastBorder));
      } else if (wasReleased) {
        // The border came and went between two frames.
        angle = swingBack(maxAngle, (sinceRelease / moved) * elapsed);
      }
      if (wasReleased) tick();

      pointer.style.transform = `rotate(${-angle}deg)`;
      lastRotation = rotation;
      lastTime = time;
      frame = requestAnimationFrame(update);
    }

    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      pointer.style.transform = '';
    };
  }, [discRef, pointerRef, isActive, segmentAngle]);
}

function Wheel({ entries, onSpinStart, onResult }) {
  const [rotation, setRotation] = useState(0);
  const [duration, setDuration] = useState(0);
  const [winner, setWinner] = useState(null);
  const isSpinning = winner !== null;
  const segmentAngle = 360 / entries.length;
  const colors = arrangeColors(entries.length);
  const discRef = useRef(null);
  const pointerRef = useRef(null);

  usePointerFlick(discRef, pointerRef, isSpinning, segmentAngle);

  function spin() {
    if (isSpinning) return;

    const { turns, duration } = prefersReducedMotion()
      ? REDUCED_MOTION_SPIN
      : SPIN;

    const index = Math.floor(Math.random() * entries.length);
    const position = BORDER_MARGIN + Math.random() * (1 - 2 * BORDER_MARGIN);
    const target = (index + position) * segmentAngle;
    const remaining = (((-target - rotation) % 360) + 360) % 360;

    setRotation(rotation + turns * 360 + remaining);
    setDuration(duration);
    setWinner(entries[index]);
    prepareFeedback();
    onSpinStart();
  }

  function handleTransitionEnd() {
    setWinner(null);
    announceResult();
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
          ref={discRef}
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
            const color = colors[index];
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
      <svg
        ref={pointerRef}
        className='wheel-pointer'
        viewBox='0 0 24 24'
        aria-hidden='true'
      >
        <path d='M 2 2 H 22 L 12 22 Z' />
      </svg>
    </div>
  );
}

export default Wheel;
