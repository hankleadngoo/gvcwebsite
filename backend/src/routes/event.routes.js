// src/routes/event.routes.js
const express = require('express');
const router  = express.Router();
const { listEvents, getEventBySlug } = require('../controllers/event.controller');

// GET /api/events
router.get('/', listEvents);

// GET /api/events/:slug
router.get('/:slug', getEventBySlug);

module.exports = router;
