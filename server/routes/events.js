const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authmiddleware');
const { createEvent, getAllEvents, findEventById, updateEvent, deleteEvent } = require('../controllers/eventController');



router.get('/', getAllEvents);
router.get('/:id', findEventById);
router.post('/', protect, admin, createEvent);
router.put('/:id', protect, admin, updateEvent);
router.delete('/:id', protect, admin, deleteEvent);

module.exports = router;
