// controllers/leaderboardController.js
const leaderboardModel = require('../models/leaderboardModel');


module.exports.getSkillpointsLeaderboard = (req, res) => {
  leaderboardModel.getSkillpointsLeaderboard((error, results) => {
    if (error) {
      console.error("Error fetching skillpoints leaderboard:", error);
      return res.status(500).json(error);
    }
    res.status(200).json(results);
  });
};