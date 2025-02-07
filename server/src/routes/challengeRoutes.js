const express = require('express');
const router = express.Router();
const challengeController = require('../controllers/challengeController');
const completionController = require('../controllers/completionController');

router.get('/', challengeController.readAllChallenge);
router.post('/:id/join', completionController.startOngoingChallenge);
router.get('/ongoing/:user_id', completionController.getOngoingChallenges);
router.post('/:id/complete', completionController.validate, completionController.insertCompletion);
router.get('/completed/:user_id', completionController.getCompletedChallenges);
router.post('/', challengeController.createNewChallenge, challengeController.readChallengeById);
router.put('/:id', challengeController.validate, challengeController.updateChallengeById, challengeController.readChallengeById);
router.delete('/:id', challengeController.deleteChallengeById);

module.exports = router;