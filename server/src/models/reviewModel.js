
const pool = require('../services/db');

module.exports.selectAll = (callback) => {
    const SQLSTATEMENT = `
        SELECT r.review_id, r.review_amt, r.challenge_id, r.user_id,
            r.created_at, r.updated_at,
            u.username,
            fc.challenge
        FROM Reviews r
        JOIN User u ON u.user_id = r.user_id
        JOIN FitnessChallenge fc ON fc.challenge_id = r.challenge_id
        ORDER BY r.created_at DESC;
    `;
    pool.query(SQLSTATEMENT, callback);
};

module.exports.selectById = (reviewId, callback) => {
    const SQLSTATEMENT = `
        SELECT r.review_id, r.review_amt, r.challenge_id, r.user_id,
            r.created_at, r.updated_at,
            u.username,
            fc.challenge
        FROM Reviews r
        JOIN User u ON u.user_id = r.user_id
        JOIN FitnessChallenge fc ON fc.challenge_id = r.challenge_id
        WHERE r.review_id = ?;
    `;
    pool.query(SQLSTATEMENT, [reviewId], callback);
};

module.exports.checkDuplicateReview = (userId, challengeId, callback) => {
    const SQLSTATEMENT = `
        SELECT review_id
        FROM Reviews
        WHERE user_id = ? AND challenge_id = ?
        LIMIT 1;
    `;
    pool.query(SQLSTATEMENT, [userId, challengeId], callback);
};

module.exports.checkUserCompletion = (userId, challengeId, callback) => {
    const SQLSTATEMENT = `
        SELECT complete_id
        FROM UserCompletion
        WHERE user_id = ? AND challenge_id = ? AND completed = true
        LIMIT 1;
    `;
    pool.query(SQLSTATEMENT, [userId, challengeId], callback);
};

module.exports.insertSingle = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO Reviews (challenge_id, user_id, review_amt)
        VALUES (?, ?, ?);
    `;
    pool.query(SQLSTATEMENT, [data.challenge_id, data.user_id, data.review_amt], callback);
};

module.exports.updateById = (data, callback) => {
    const SQLSTATEMENT = `
        UPDATE Reviews
        SET challenge_id = ?, user_id = ?, review_amt = ?
        WHERE review_id = ?;
    `;
    pool.query(SQLSTATEMENT, [data.challenge_id, data.user_id, data.review_amt, data.review_id], callback);
};

module.exports.deleteById = (reviewId, callback) => {
    const SQLSTATEMENT = `DELETE FROM Reviews WHERE review_id = ?;`;
    pool.query(SQLSTATEMENT, [reviewId], callback);
};