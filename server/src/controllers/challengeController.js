const model = require('../models/challengeModel');

module.exports.readAllChallenge = (req, res) => {
  const callback = (error, results) => {
    if (error) {
      console.error("Error readAllChallenge:", error);
      return res.status(500).json(error);
    } else {
      res.status(200).json(results);
    }
  };
  model.selectAll(callback);
};

module.exports.createNewChallenge = (req, res, next) => {
  if (!req.body.challenge || !req.body.user_id || !req.body.skillpoints) {
    return res.status(400).json({ message: "Missing challenge, user_id or skillpoints" });
  }
  const data = {challenge: req.body.challenge,user_id: req.body.user_id,skillpoints: req.body.skillpoints};
  const callback = (error, results) => {
    if (error) {
      console.error("Error createNewChallenge:", error);
      return res.status(500).json(error);
    } else {
      req.challengeId = results.insertId;
      next();
    }
  };
  model.insertSingle(data, callback);
};

module.exports.readChallengeById = (req, res) => {
  let challengeId = req.challengeId || req.params.id;
  const callback = (error, results) => {
    if (error) {
      console.error("Error readChallengeById:", error);
      return res.status(500).json(error);
    } else {
      if (results.length === 0) {
        return res.status(404).json({ message: "Challenge not found" });
      } else {
        res.status(200).json(results[0]);
      }
    }
  };
  model.selectById(challengeId, callback);
};

module.exports.validate = (req, res, next) => {
  if (!req.body.user_id) {
    return res.status(400).json({ message: "User id is required for validation" });
  }
  const data = {challenge_id: req.params.id,user_id: req.body.user_id};
  const callback = (error, results) => {
    if (error) {
      console.error("Error in challenge validation:", error);
      return res.status(500).json(error);
    } else {
      if (results.length === 0) {
        return res.status(403).json({ message: "Forbidden: You are not the creator of this challenge" });
      } else {
        next();
      }
    }
  };
  model.validate(data, callback);
};

module.exports.updateChallengeById = (req, res, next) => {
  if (!req.body.challenge || !req.body.user_id || !req.body.skillpoints) {
    return res.status(400).json({ message: "Missing challenge, user_id or skillpoints" });
  }
  const data = {id: req.params.id,challenge: req.body.challenge,user_id: req.body.user_id,skillpoints: req.body.skillpoints};
  const callback = (error, results) => {
    if (error) {
      console.error("Error updateChallengeById:", error);
      return res.status(500).json(error);
    } else {
      if (results.affectedRows === 0) {
        return res.status(404).json({ message: "Challenge not found" });
      } else {
        req.challengeId = req.params.id;
        next();
      }
    }
  };
  model.updateById(data, callback);
};

module.exports.deleteChallengeById = (req, res) => {
  const callback = (error, results) => {
    if (error) {
      console.error("Error deleteChallengeById:", error);
      return res.status(500).json(error);
    } else {
      if (results.affectedRows === 0) {
        return res.status(404).json({ message: "Challenge not found" });
      } else {
        res.status(204).send();
      }
    }
  };
  model.deleteById(req.params.id, callback);
};