module.exports = function logger(req, res, next) {
  const start = performance.now()
  res.on('finish', () => {
    const duration = (performance.now() - start).toFixed(2)
    req.app.locals.log(req.method, req.originalUrl, res.statusCode, duration + ' ms')
  })
  next()
}
