const router = require('express').Router()
const controller = require('../controllers/trips.controller')
const loadItem = require('../middlewares/load-item')
const validate = require('../middlewares/validate')
const { trips } = require('../lib/schema')

const checkTrip = validate(trips)
router.get('/', controller.list)
router.get('/new', controller.prepareForm, controller.form)
router.post('/', controller.prepareForm, checkTrip, controller.create)
router.get('/:id', loadItem, controller.show)
router.get('/:id/edit', loadItem, controller.prepareForm, controller.form)
router.post('/:id', loadItem, controller.prepareForm, checkTrip, controller.update)
router.post('/:id/delete', loadItem, controller.remove)

module.exports = router
