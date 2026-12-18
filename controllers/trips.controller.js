const notFound = require('../middlewares/not-found')

exports.list = async (req, res) => {
  const service = req.app.locals.trips
  const result = await service.list(req.query, !res.locals.api)
  if (res.locals.api) return res.json(result.rows)

  function link(page) {
    return '/trips?' + new URLSearchParams({ ...result.filters, page })
  }
  const message = req.query.msg === 'deleted' ? 'Trip deleted.' : ''
  res.render('trips/list', { ...result, sorts: service.sorts, link, message })
}

exports.show = (req, res) => {
  if (res.locals.api) return res.json(req.item)

  let message = ''
  if (req.query.msg === 'created') message = 'Trip created.'
  if (req.query.msg === 'updated') message = 'Trip updated.'
  res.render('trips/show', { trip: req.item, message })
}

exports.prepareForm = (req, res, next) => {
  res.locals.form = 'trips/form'
  res.locals.id = req.item?.id
  res.locals.values = req.body || req.item || {}
  res.locals.errors = {}
  res.locals.message = ''
  next()
}

exports.form = (req, res) => res.render('trips/form')

exports.create = async (req, res) => {
  const trip = await req.app.locals.trips.create(req.values)
  res.redirect(303, '/trips/' + trip.id + '?msg=created')
}

exports.update = async (req, res, next) => {
  const trip = await req.app.locals.trips.update(req.item.id, req.values)
  if (!trip) return notFound(req, res, next)
  res.redirect(303, '/trips/' + trip.id + '?msg=updated')
}

exports.remove = async (req, res, next) => {
  const deleted = await req.app.locals.trips.remove(req.item.id)
  if (!deleted) return notFound(req, res, next)
  res.redirect(303, '/trips?msg=deleted')
}
