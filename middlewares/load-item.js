const missing = require('./not-found')
module.exports = async (req, res, next) => {
  req.item = await req.app.locals.trips.find(req.params.id)
  if (!req.item) return missing(req, res, next)
  next()
}
