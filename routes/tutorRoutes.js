const express = require('express');
const router = express.Router();
const tutorController = require('../controllers/tutorController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', tutorController.getAllTutors);
router.get('/my-tutors', verifyToken, tutorController.getMyTutors);
router.get('/:id', tutorController.getTutorById);

router.post('/', verifyToken, tutorController.createTutor);
router.put('/:id', verifyToken, tutorController.updateTutor);
router.patch('/:id', verifyToken, tutorController.updateTutor);
router.delete('/:id', verifyToken, tutorController.deleteTutor);

module.exports = router;

// Formatting checked