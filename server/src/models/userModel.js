const pool = require('../services/db');

module.exports.getUserByUsername = (username, callback) => {
  const SQLSTATEMENT = "SELECT * FROM User WHERE username = ?";
  pool.query(SQLSTATEMENT, [username], (error, results) => {
    if (error) return callback(error);
    callback(null, results || []);
  });
};

module.exports.createUser = (user, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO User (username, email, password, skillpoints)
    VALUES (?, ?, ?, 0)
  `;
  pool.query(SQLSTATEMENT, [user.username, user.email, user.password], callback);
};

module.exports.selectAll = (callback) => {
  const SQLSTATEMENT = "SELECT * FROM User";
  pool.query(SQLSTATEMENT, callback);
};

module.exports.validate = (username, callback) => {
  const SQLSTATEMENT = "SELECT * FROM User WHERE username = ?";
  pool.query(SQLSTATEMENT, [username], callback);
};

module.exports.insertSingle = (data, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO User (username, skillpoints)
    VALUES (?, ?)
  `;
  pool.query(SQLSTATEMENT, [data.username, data.skillpoints], callback);
};

module.exports.selectById = (userId, callback) => {
  const SQLSTATEMENT = "SELECT * FROM User WHERE user_id = ?";
  pool.query(SQLSTATEMENT, [userId], callback);
};

module.exports.updateById = (data, callback) => {
  const SQLSTATEMENT = `
    UPDATE User
    SET username = ?, skillpoints = ?
    WHERE user_id = ?
  `;
  pool.query(SQLSTATEMENT, [data.username, data.skillpoints, data.id], callback);
};