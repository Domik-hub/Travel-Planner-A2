const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateTrip } = require('../lib/calculator');

test('shared trip with tolls', () => {
  const trip = { distance: 250, consumption: 8, fuelPrice: 200, passengers: 4, tolls: 1000 };
  const result = calculateTrip(trip);
  assert.equal(result.fuelLitres, 20);
  assert.equal(result.totalCost, 5000);
  assert.equal(result.costPerPassenger, 1250);
  assert.equal(result.roundTripCost, 10000);
  assert.equal(result.category, 'With tolls');
});

const cases = [
  ['highway without tolls', [400, 7.5, 240, 3, 0], [30, 7200, 2400, 14400, 'Toll-free']],
  ['one person pays the full fare', [100, 10, 210, 1, 50], [10, 2150, 2150, 4300, 'With tolls']],
  ['smallest accepted distance', [0.01, 10, 250, 2, 0], [0.001, 0.25, 0.125, 0.5, 'Toll-free']],
  ['maximum group size', [200, 5, 230, 100, 0], [10, 2300, 23, 4600, 'Toll-free']],
  ['fractional fuel consumption and price', [125, 6.4, 209.5, 4, 24], [8, 1700, 425, 3400, 'With tolls']],
  ['round only for display', [10, 5, 201, 7, 1], [0.5, 101.5, 14.5, 203, 'With tolls']]
];
for (const [name, input, expected] of cases) {
  test(name, () => {
    const [distance, consumption, fuelPrice, passengers, tolls] = input;
    const [fuelLitres, totalCost, costPerPassenger, roundTripCost, category] = expected;
    assert.deepEqual(calculateTrip({ distance, consumption, fuelPrice, passengers, tolls }),
      { fuelLitres, totalCost, costPerPassenger, roundTripCost, category });
  });
}
