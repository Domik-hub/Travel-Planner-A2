const fields = [
  { key: 'distance', label: 'Distance', min: 0.01, max: 100000 },
  { key: 'consumption', label: 'Fuel consumption', min: 0.01, max: 200 },
  { key: 'fuelPrice', label: 'Fuel price', min: 0.01, max: 100000 },
  { key: 'passengers', label: 'Passenger count', min: 1, max: 100, integer: true },
  { key: 'tolls', label: 'Toll amount', min: 0, max: 10000000 }
];

function validate(raw) {
  const values = {};
  const errors = {};
  for (const { key, label, min, max, integer } of fields) {
    const entry = raw[key];
    if (entry == null || entry === '') {
      errors[key] = label + ' is required.';
      continue;
    }
    if (typeof entry !== 'string' || !/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i.test(entry)) {
      errors[key] = 'Enter one number.';
      continue;
    }
    const number = Number(entry);
    if (!Number.isFinite(number) || number < min || number > max) {
      errors[key] = 'Enter a value from ' + min + ' to ' + max + '.';
    } else if (integer && !Number.isInteger(number)) {
      errors[key] = 'Enter a whole number of people.';
    } else {
      values[key] = number;
    }
  }
  return { ok: Object.keys(errors).length === 0, values, errors };
}

module.exports = { fields, validate };
