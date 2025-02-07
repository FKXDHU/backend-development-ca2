// routes/reviewRoutes.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/reviewController');

router.get('/', controller.readAllReview);
router.get('/:id', controller.readReviewById);
router.post('/', controller.createReview);
router.put('/:id', controller.updateReviewById);
router.delete('/:id', controller.deleteReviewById);

module.exports = router;