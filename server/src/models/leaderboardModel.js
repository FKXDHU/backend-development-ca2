
const pool = require('../services/db');


module.exports.getSkillpointsLeaderboard = (callback) => {
  const SQLSTATEMENT = `
    SELECT username, skillpoints
    FROM User
    ORDER BY skillpoints DESC
    LIMIT 10
  `;
  pool.query(SQLSTATEMENT, callback);
};