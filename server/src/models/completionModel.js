const pool = require('../services/db');

module.exports.insertOngoingChallenge = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO OngoingChallenges (user_id, challenge_id)
    VALUES (?, ?)
  `;
  pool.query(SQLSTATEMENT, [data.user_id, data.challenge_id], callback);
};

module.exports.selectOngoingByUserId = (user_id, callback) => {
  const SQLSTATEMENT = `
    SELECT oc.challenge_id, fc.challenge, fc.skillpoints
    FROM OngoingChallenges oc
    JOIN FitnessChallenge fc ON oc.challenge_id = fc.challenge_id
    WHERE oc.user_id = ?
  `;
  pool.query(SQLSTATEMENT, [user_id], callback);
};

module.exports.removeOngoingChallenge = (user_id, challenge_id, callback) => {
  const SQLSTATEMENT = `
    DELETE FROM OngoingChallenges
    WHERE user_id = ? AND challenge_id = ?
  `;
  pool.query(SQLSTATEMENT, [user_id, challenge_id], callback);
};

module.exports.selectChallengeById = (challenge_id, callback) => {
  const SQLSTATEMENT = `SELECT * FROM FitnessChallenge WHERE challenge_id = ?`;
  pool.query(SQLSTATEMENT, [challenge_id], callback);
};

module.exports.insertCompletion = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO UserCompletion (challenge_id, user_id, completed, creation_date, notes)
    VALUES (?, ?, ?, ?, ?)
  `;
  pool.query(SQLSTATEMENT, [data.challenge_id, data.user_id, data.completed, data.creation_date, data.notes], callback);
};

module.exports.updateUserSkillpoints = (user_id, skillpointsAwarded, callback) => {
  const SQLSTATEMENT = `
    UPDATE User
    SET skillpoints = skillpoints + ?
    WHERE user_id = ?
  `;
  pool.query(SQLSTATEMENT, [skillpointsAwarded, user_id], callback);
};

module.exports.getCompletedChallenges = (user_id, callback) => {
  const SQLSTATEMENT = `
    SELECT uc.challenge_id, fc.challenge, uc.completed, uc.creation_date, uc.notes, fc.skillpoints
    FROM UserCompletion uc
    JOIN FitnessChallenge fc ON uc.challenge_id = fc.challenge_id
    WHERE uc.user_id = ?
  `;
  pool.query(SQLSTATEMENT, [user_id], callback);
};