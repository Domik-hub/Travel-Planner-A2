function isDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || text.startsWith('0000')) return false
  const date = new Date(text)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === text
}

function validate(schema) {
  return function checkFields(req, res, next) {
    const input = req.method === 'GET' ? req.query : req.body || {}
    const errors = {}
    req.values = {}

    for (const [key, rule] of Object.entries(schema)) {
      const raw = input[key]
      const numeric = rule.type === 'number' || rule.type === 'integer'
      if (raw != null && typeof raw !== 'string' && !(numeric && typeof raw === 'number')) {
        errors[key] = 'Enter one value.'
        continue
      }

      const text = String(raw ?? '').trim()
      if (!text) {
        if (rule.required) errors[key] = 'This field is required.'
        else req.values[key] = ''
        continue
      }

      let value = text
      if (numeric) {
        value = Number(text)
        if (!Number.isFinite(value) || /^[-+]?0[xob]/i.test(text)) {
          errors[key] = 'Enter a decimal number.'
        } else if (rule.type === 'integer' && !Number.isInteger(value)) {
          errors[key] = 'Enter a whole number.'
        }
      }
      if (rule.type === 'date' && !isDate(text)) errors[key] = 'Enter a valid date.'
      if (rule.type === 'enum' && !rule.options.includes(text)) errors[key] = 'Choose a listed value.'

      const size = rule.type === 'string' ? text.length : value
      if (size < rule.min) errors[key] = 'Minimum: ' + rule.min
      if (size > rule.max) errors[key] = 'Maximum: ' + rule.max
      if (!errors[key]) req.values[key] = value
    }

    if (Object.keys(errors).length === 0) return next()
    const error = new Error('Check the highlighted fields.')
    error.status = 400
    error.errors = errors
    next(error)
  }
}

module.exports = validate
