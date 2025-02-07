const pool = require('../services/db');

module.exports.selectAll = (callback) => {
  const SQLSTATEMENT = `SELECT * FROM FitnessChallenge`;
  pool.query(SQLSTATEMENT, callback);
};

module.exports.insertSingle = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO FitnessChallenge (challenge, creator_id, skillpoints)
    VALUES (?, ?, ?)
  `;
  const VALUES = [data.challenge, data.user_id, data.skillpoints];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.selectById = (challengeId, callback) => {
  const SQLSTATEMENT = `SELECT * FROM FitnessChallenge WHERE challenge_id = ?`;
  pool.query(SQLSTATEMENT, [challengeId], callback);
};

module.exports.updateById = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE FitnessChallenge
    SET challenge = ?, creator_id = ?, skillpoints = ?
    WHERE challenge_id = ?
  `;
  const VALUES = [data.challenge, data.user_id, data.skillpoints, data.id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.deleteById = (challengeId, callback) => {
  const SQLSTATEMENT = `DELETE FROM FitnessChallenge WHERE challenge_id = ?`;
  pool.query(SQLSTATEMENT, [challengeId], callback);
};

module.exports.validate = (data, callback) => {
  const SQLSTATEMENT = `
    SELECT * FROM FitnessChallenge 
    WHERE challenge_id = ? AND creator_id = ?
  `;
  const VALUES = [data.challenge_id, data.user_id];
  pool.query(SQLSTATEMENT, VALUES, callback);
};
