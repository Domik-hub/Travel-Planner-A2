const { calculateTrip } = require('../lib/calculator')

module.exports = storage => ({
  calculate(values) {
    return storage.append(values, calculateTrip(values))
  },
  history(limit = '20') {
    if (typeof limit !== 'string' || !/^([1-9]\d?|100)$/.test(limit))
      throw Object.assign(new Error('Limit must be 1–100.'), { kind: 'invalid' })
    return storage.list(+limit)
  },
  clear: storage.clear
})
