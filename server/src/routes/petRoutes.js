const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const petController = require('../controllers/petController');

router.use(verifyToken);

router.get('/marketplace', petController.viewMarket);  
router.post('/equip', petController.equipGearToPet);        
router.post('/unequip', petController.unequipGearFromPet);     
router.post('/purchaseitem', petController.purchaseItem);    

router.get('/:id', petController.getAllPetsByUser);      
router.post('/:id', petController.addNewPet); 
router.put('/:id/:action', petController.interact); 
router.post('/:id/levelup', petController.levelUp); 
router.post('/sell/:petId', petController.sellPet)
router.delete('/marketplace/remove/:gearId', petController.removeListing);
router.post('/hunt/:petId', petController.huntNPC);
router.post('/marketplace/list', petController.listGearForSale);
router.get('/users/:id/gear', petController.viewUserGear); 

module.exports = router;