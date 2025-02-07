const completionModel = require('../models/completionModel');
const userModel = require('../models/userModel');

module.exports.startOngoingChallenge = (req, res) => {
  const data = {user_id: req.body.user_id,challenge_id: req.params.id};
  const callback = (error, results) => {
    if (error) {
      console.error("Error starting ongoing challenge:", error);
      return res.status(500).json(error);
    } else {
      res.status(201).json({ message: "Challenge started successfully", track_id: results.insertId });
    }
  };
  completionModel.insertOngoingChallenge(data, callback);
};

module.exports.validate = (req, res, next) => {
  const challenge_id = req.params.id;
  const callback = (error, results) => {
    if (error) {
      console.error("Error validating challenge:", error);
      return res.status(500).json(error);
    } else {
      if (results.length === 0) {
        return res.status(404).json({ message: "Challenge not found" });
      } else {
        req.challenge = results[0];
        next();
      }
    }
  };
  completionModel.selectChallengeById(challenge_id, callback);
};

module.exports.insertCompletion = (req, res) => {
  const challenge_id = req.params.id;
  const challenge = req.challenge;
  const skillpointsAwarded = req.body.completed ? challenge.skillpoints : 5;
  const data = {challenge_id,user_id: req.body.user_id,completed: req.body.completed,creation_date: new Date(req.body.creation_date).toISOString().slice(0, 19).replace('T', ' '),notes: req.body.notes};
  const callbackInsert = (error, results) => {
    if (error) {
      console.error("Error inserting completion:", error);
      return res.status(500).json(error);
    } else {
      const callbackUpdateUser = (err) => {
        if (err) {
          console.error("Error updating skillpoints:", err);
          return res.status(500).json(err);
        } else {
          const callbackRemoveOngoing = (removeErr) => {
            if (removeErr) {
              console.error("Error removing ongoing challenge:", removeErr);
              return res.status(500).json(removeErr);
            } else {
              const callbackFetchUser = (userErr, userResults) => {
                if (userErr) {
                  console.error("Error fetching updated user:", userErr);
                  return res.status(500).json(userErr);
                } else {
                  res.status(201).json({complete_id: results.insertId,challenge_id,user_id: data.user_id,completed: data.completed,creation_date: data.creation_date,notes: data.notes,updatedSkillpoints: userResults[0].skillpoints});
                }
              };
              userModel.selectById(data.user_id, callbackFetchUser);
            }
          };
          completionModel.removeOngoingChallenge(data.user_id, challenge_id, callbackRemoveOngoing);
        }
      };
      completionModel.updateUserSkillpoints(data.user_id, skillpointsAwarded, callbackUpdateUser);
    }
  };
  completionModel.insertCompletion(data, callbackInsert);
};

module.exports.getOngoingChallenges = (req, res) => {
  const user_id = req.params.user_id;
  const callback = (error, results) => {
    if (error) {
      console.error("Error fetching ongoing challenges:", error);
      return res.status(500).json(error);
    } else {
      res.status(200).json(results);
    }
  };
  completionModel.selectOngoingByUserId(user_id, callback);
};

module.exports.getCompletedChallenges = (req, res) => {
  const user_id = req.params.user_id;
  const callback = (error, results) => {
    if (error) {
      console.error("Error fetching completed challenges:", error);
      return res.status(500).json(error);
    } else {
      res.status(200).json(results);
    }
  };
  completionModel.getCompletedChallenges(user_id, callback);
};