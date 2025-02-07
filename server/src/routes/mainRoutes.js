const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');

const userRouter = require('../routes/userRoutes');
const challengeRouter = require('../routes/challengeRoutes');
const petRouter = require('../routes/petRoutes');
const authRouter = require('../routes/authRoutes');
const leaderboardRouter = require('../routes/leaderboardRoutes');
const reviewRouter = require('../routes/reviewRoutes')

router.use("/auth", authRouter);
router.use("/users", verifyToken, userRouter);
router.use("/challenges", verifyToken, challengeRouter); 
router.use("/pets", verifyToken, petRouter);
router.use("/leaderboard", verifyToken, leaderboardRouter);
router.use("/reviews", verifyToken, reviewRouter)

module.exports = router;