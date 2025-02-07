const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.post('/', userController.validate, userController.createNewUser, userController.readUserById);
router.get('/', userController.readAllUser);
router.get('/me', userController.getMe);
router.get('/:id', userController.readUserById);
router.put('/:id', userController.updateUserById, userController.readUserById);

module.exports = router;