exports.prepare = (req, res, next) => {
  const values = req.method === 'GET' ? req.query : req.body || {}
  res.locals.form = 'calculator'
  res.locals.values = values
  res.locals.errors = {}
  res.locals.message = ''
  res.locals.result = null
  if (req.method === 'GET' && Object.keys(values).length === 0) {
    return res.render('calculator')
  }
  next()
}

exports.calculate = async (req, res) => {
  const row = await req.app.locals.calc.calculate(req.values)
  if (res.locals.api) return res.json({ input: row.input, result: row.result, calculatedAt: row.createdAt })
  res.render('calculator', { result: row.result })
}
exports.history = async (req, res) => {
  const rows = await req.app.locals.calc.history(res.locals.api ? req.query.limit : '10')
  if (res.locals.api) return res.json(rows)
  res.render('history', { rows })
}
exports.clear = async (req, res) => {
  await req.app.locals.calc.clear()
  res.sendStatus(204)
}
