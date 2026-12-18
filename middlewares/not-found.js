module.exports = function notFound(req, res, next) {
  const error = new Error('Page or trip not found.')
  error.status = 404
  next(error)
}
