const express = require('express');
const controller = require('../controllers/events.controller');
const { validate: eventRules } = require('../models/events.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router({ caseSensitive: true, strict: true });
const collectionMethods = methodNotAllowed('GET, POST');
const itemMethods = methodNotAllowed('GET, PUT, PATCH, DELETE');
const validateEvent = validate(eventRules);
const validatePatch = validate(eventRules, true);

router.route('/')
    .head(collectionMethods)
    .get(controller.list)
    .post(validateEvent, controller.create)
    .all(collectionMethods);

router.route('/:id')
    .head(itemMethods)
    .get(controller.get)
    .put(validateEvent, controller.replace)
    .patch(validatePatch, controller.update)
    .delete(controller.remove)
    .all(itemMethods);

module.exports = router;
