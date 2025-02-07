const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const userController = require('../controllers/userController')
const challengeController = require('../controllers/challengeController');
const completionController = require('../controllers/completionController');

router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser); 

router.get('/', userController.readAllUser);

router.get('/', challengeController.readAllChallenge);

router.get('/completed/:user_id', completionController.getCompletedChallenges);

module.exports = router;