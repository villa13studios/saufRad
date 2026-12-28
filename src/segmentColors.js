// `hue` is the position on the color circle. Colors one step apart look similar.
const PALETTE = [
  { color: '#5187e3', hue: 5 }, // blue
  { color: '#f2c14e', hue: 2 }, // yellow
  { color: '#ef6b6b', hue: 0 }, // coral
  { color: '#45b8c0', hue: 4 }, // teal
  { color: '#a97be0', hue: 6 }, // purple
  { color: '#f0924c', hue: 1 }, // orange
  { color: '#5fbf77', hue: 3 }, // green
  { color: '#e87bb5', hue: 7 }, // pink
];

const REPEAT_COST = 100;
const SIMILAR_NEIGHBOR_COST = 15;
const REPEATED_PAIR_COST = 10;

function areSimilar(a, b) {
  const distance = Math.abs(a.hue - b.hue);
  return Math.min(distance, PALETTE.length - distance) === 1;
}

function hasPair(arranged, a, b) {
  return arranged.some((current, index) => {
    const next = arranged[index + 1];
    return (current === a && next === b) || (current === b && next === a);
  });
}

function placementCost(candidate, arranged, count) {
  const index = arranged.length;
  let cost = 0;

  // Repeating a color gets cheaper with the distance, measured the short way
  // around the wheel.
  arranged.forEach((other, otherIndex) => {
    if (other !== candidate) return;
    const distance = index - otherIndex;
    cost += REPEAT_COST / Math.min(distance, count - distance) ** 2;
  });

  // The last segment also touches the first one.
  const neighbors = index === 0 ? [] : [arranged[index - 1]];
  if (index > 1 && index === count - 1) neighbors.push(arranged[0]);

  for (const neighbor of neighbors) {
    if (areSimilar(neighbor, candidate)) cost += SIMILAR_NEIGHBOR_COST;
    if (hasPair(arranged, neighbor, candidate)) cost += REPEATED_PAIR_COST;
  }
  return cost;
}

// Fills the wheel segment by segment, always with the color that fits best, so
// that no visible pattern emerges. The same count always gives the same result.
export function arrangeColors(count) {
  const arranged = [];
  while (arranged.length < count) {
    const costs = PALETTE.map((candidate) =>
      placementCost(candidate, arranged, count),
    );
    arranged.push(PALETTE[costs.indexOf(Math.min(...costs))]);
  }
  return arranged.map((entry) => entry.color);
}
