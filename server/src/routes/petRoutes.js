const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const petController = require('../controllers/petController');

// Ensure the token is verified for all endpoints below
router.use(verifyToken);

router.get('/marketplace', petController.viewMarket);          // View marketplace gear (listed for sale)
router.post('/equip', petController.equipGearToPet);          // Equip gear to a pet
router.post('/unequip', petController.unequipGearFromPet);     // ✅ NEW: Unequip gear from a pet
router.post('/purchaseitem', petController.purchaseItem);      // Purchase an item from the marketplace

// Pet management endpoints:
router.get('/:id', petController.getAllPetsByUser);          // Get pets for a user
router.post('/:id', petController.addNewPet);               // Adopt a new pet
router.put('/:id/:action', petController.interact);         // Interact with a pet (feed, play, train, rest)
router.post('/:id/levelup', petController.levelUp);         // Level up a pet
router.post('/sell/:petId', petController.sellPet);         // Sell a pet
router.delete('/marketplace/remove/:gearId', petController.removeListing);

// NPC Hunt endpoint (replacing pet battles):
router.post('/hunt/:petId', petController.huntNPC);        // Hunt an NPC using rock-paper-scissors
router.post('/marketplace/list', petController.listGearForSale); // List gear for sale
router.get('/users/:id/gear', petController.viewUserGear); // View a user's gear

module.exports = router;