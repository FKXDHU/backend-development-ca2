// routes/leaderboardRoutes.js
const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboardController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);


router.get('/skillpoints', leaderboardController.getSkillpointsLeaderboard);

module.exports = router;