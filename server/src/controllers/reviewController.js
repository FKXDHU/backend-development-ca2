const model = require('../models/reviewModel');

module.exports.readAllReview = (req, res) => {
    const callback = (error, results) => {
        if (error) {
        console.error("Error readAllReview:", error);
        return res.status(500).json(error);
        }
        return res.status(200).json(results);
    };
    model.selectAll(callback);
};

module.exports.readReviewById = (req, res) => {
    const review_id = req.params.id;
    const callback = (error, results) => {
        if (error) {
        console.error("Error readReviewById:", error);
        return res.status(500).json(error);
        }
        if (!results || results.length === 0) {
        return res.status(404).json({ message: "Review not found" });
        }
        return res.status(200).json(results[0]);
    };
    model.selectById(review_id, callback);
};

module.exports.createReview = (req, res) => {
    const { challenge_id, user_id, review_amt } = req.body;
    if (!challenge_id) {return res.status(400).send("Error: challenge_id is undefined");}
    if (!user_id) {return res.status(400).send("Error: user_id is undefined");}
    if (!review_amt || review_amt < 1 || review_amt > 5) {return res.status(400).send("Error: review_amt must be between 1 and 5");}
    model.checkDuplicateReview(user_id, challenge_id, (errDup, dupRows) => {
        if (errDup) {
            console.error("Error checking duplicate:", errDup);
            return res.status(500).json(errDup);
            }
            if (dupRows && dupRows.length > 0) {
            return res.status(409).json({message: "You have already reviewed this challenge. Please update your existing review."});
        }
        model.checkUserCompletion(user_id, challenge_id, (errComp, compRows) => {
            if (errComp) {
                console.error("Error checking completion:", errComp);
                return res.status(500).json(errComp);
            }
            if (!compRows || compRows.length === 0) {
                return res.status(403).json({message: "You cannot review a challenge you haven't completed."});
            }
            const data = { challenge_id, user_id, review_amt };
            model.insertSingle(data, (errInsert, resultsInsert) => {
                if (errInsert) {
                    console.error("Error createReview:", errInsert);
                    return res.status(500).json(errInsert);
                }
                return res.status(201).json({message: "Review created successfully",review_id: resultsInsert.insertId});
            });
        });
    });
};

module.exports.updateReviewById = (req, res) => {
    const review_id = req.params.id;
    const { challenge_id, user_id, review_amt } = req.body;
    if (!review_id) {return res.status(400).send("Error: review_id is undefined");}
    if (!challenge_id) {return res.status(400).send("Error: challenge_id is undefined");}
    if (!user_id) {return res.status(400).send("Error: user_id is undefined");}
    if (!review_amt || review_amt < 1 || review_amt > 5) {return res.status(400).send("Error: review_amt must be between 1 and 5");}
    const data = { review_id, challenge_id, user_id, review_amt };
    model.updateById(data, (error, results) => {
        if (error) {
        console.error("Error updateReviewById:", error);
        return res.status(500).json(error);
        }
        if (results.affectedRows === 0) {
        return res.status(404).json({ message: "Review not found or not updated" });
        }
        return res.status(200).json({ message: "Review updated successfully" });
    });
};

module.exports.deleteReviewById = (req, res) => {
    const review_id = req.params.id;
    if (!review_id) {
        return res.status(400).send("Error: review_id is undefined");
    }
    model.deleteById(review_id, (error, results) => {
        if (error) {
            console.error("Error deleteReviewById:", error);
            return res.status(500).json(error);
        }
        if (results.affectedRows === 0) {return res.status(404).json({ message: "Review not found" });}
        return res.status(204).send();
    });
};