module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err)
  const status = err.kind === 'invalid' ? 400 : err.status || 500
  res.status(status)
  const api = /^\/api(\/|$)/i.test(req.path)
  if (status >= 500) {
    console.error(err.stack)
    const message = 'Internal server error'
    return api ? res.json({ error: message }) : res.render('error', { status, message })
  }
  const message = err.type ? 'Invalid request body.' : err.message
  if (api) {
    const error = { 404: 'NotFound', 409: 'Conflict', 405: 'MethodNotAllowed' }[status] || 'ValidationError'
    return res.json({ error, message, details: err.errors })
  }
  if (res.locals.form && [400,409].includes(status))
    return res.render(res.locals.form, { message, errors: err.errors || {} })
  res.render('error', { status, message })
}
