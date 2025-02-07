const model = require('../models/petModel');

exports.getAllPetsByUser = (req, res) => {
  const userId = req.params.id;
  model.selectPetsByUserId(userId, (err, results) => {
    if (err) return res.status(500).json(err);
    res.status(200).json(results);
  });
};

exports.addNewPet = (req, res) => {
  const cost = 5;
  const userId = req.params.id;
  model.getSkillPointsByUserId(userId, (err, points) => {
    if (err) return res.status(500).json(err);
    if (points < cost) return res.status(400).json({ message: "Not enough skill points to adopt a pet" });
    model.deduct(userId, cost, (err) => {
      if (err) return res.status(500).json(err);
      const breeds = [{ type: 'Dog', rarity: 'Common' },{ type: 'Cat', rarity: 'Rare' },{ type: 'Bird', rarity: 'Epic' },{ type: 'Rabbit', rarity: 'Common' },{ type: 'Hamster', rarity: 'Rare' }];
      const breedData = Math.random() < 0.01 ? { type: 'Dragon', rarity: 'Legendary' } : breeds[Math.floor(Math.random() * breeds.length)];
      const pet = {user_id: userId,breed: breedData.type,rarity: breedData.rarity,level: 1,experience: 0,energy: 100,hunger: 0,happiness: 100,strength: 10,agility: 10,intelligence: 10,friendliness: 10,is_defending: false};
      model.insertPet(pet, (err, result) => {
        if (err) return res.status(500).json(err);
        res.status(201).json({ message: "New pet adopted successfully", pet_id: result.insertId, remainingSkillPoints: points - cost });
      });
    });
  });
};

exports.interact = (req, res) => {
  const { id: petId, action } = req.params;
  const cost = { feed: 1, play: 2, train: 3, rest: 0 }[action] || 5;
  model.getSkillPointsById(petId, (err, points, userId) => {
    if (err) return res.status(500).json(err);
    if (points < cost) return res.status(400).json({ message: "Not enough skill points" });
    model.deduct(userId, cost, (err) => {
      if (err) return res.status(500).json(err);
      model.getPetById(petId, (err, pet) => {
        if (err) return res.status(500).json(err);
        if (!pet) return res.status(404).json({ message: "Pet not found" });
        if ((action === 'train' || action === 'play') && pet.energy <= 0)
          return res.status(400).json({ message: "Pet has 0 energy and cannot perform this action" });
        model.interactWPet(petId, action, (err) => {
          if (err) return res.status(500).json(err);
          res.status(200).json({ message: `${action} pet successfully`, remainingSkillPoints: points - cost });
        });
      });
    });
  });
};

exports.levelUp = (req, res) => {
  const petId = req.params.id;
  console.log(`📢 Level Up Request for Pet ID: ${petId}`);
  model.getPetById(petId, (err, pet) => {
    if (err) {
      console.error("Error retrieving pet from DB:", err);
      return res.status(500).json({ message: "Error retrieving pet", error: err });
    }
    if (!pet) {
      return res.status(404).json({ message: "Pet not found" });
    }
    const threshold = pet.level * 10;
    console.log(`🔎 XP Check: Current XP: ${pet.experience}, Needed XP: ${threshold}`);
    if (pet.experience < threshold) {
      console.log("⚠ Not enough XP to level up.");
      return res.status(400).json({ message: "Not enough experience to level up", experienceNeeded: threshold - pet.experience });
    }
    const newStats = {strength: pet.strength ? pet.strength + 2 : 10,agility: pet.agility ? pet.agility + 2 : 10,intelligence: pet.intelligence ? pet.intelligence + 2 : 10,friendliness: pet.friendliness ? pet.friendliness + 2 : 10,energy: Math.min(pet.energy + 10, 100)};
    model.levelUpPet(petId, pet.level + 1, pet.experience - threshold, newStats, (err) => {
      if (err) {
        console.error("Error leveling up pet:", err);
        return res.status(500).json({ message: "Error updating pet level", error: err });
      }
      console.log(`Pet ${petId} leveled up successfully!`);
      res.status(200).json({ message: "Pet leveled up successfully!", newLevel: pet.level + 1, updatedStats: newStats });
    });
  });
};

exports.sellPet = (req, res) => {
  const petId = req.params.petId;
  const userId = req.body.userId;
  model.getPetDetails(petId, (err, pet) => {
    if (err) return res.status(500).json(err);
    if (!pet) return res.status(404).json({ message: "Pet not found" });
    model.calculateSalePrice(pet, (err, salePrice) => {
      if (err) return res.status(500).json(err);
      model.deletePet(petId, (err) => {
        if (err) return res.status(500).json(err);
        model.refundSkillPoints(userId, salePrice, (err) => {
          if (err) return res.status(500).json(err);
          res.status(200).json({ message: "Pet sold successfully", salePrice: salePrice });
        });
      });
    });
  });
};

exports.huntNPC = (req, res) => {
  const petId = req.params.petId;
  const { move, enemyHP: providedEnemyHP, petHP: providedPetHP, npc } = req.body;
  if (!move) {
    return res.status(400).json({ message: "Move is required" });
  }
  if (move === "retreat") {
    return res.status(200).json({ message: "You retreated from the hunt.", battleOver: true });
  }
  model.getPetById(petId, (err, pet) => {
    if (err) return res.status(500).json({ message: "Error retrieving pet", error: err });
    if (!pet) return res.status(404).json({ message: "Pet not found" });
    model.getEquippedGearByPetId(petId, (err, gear) => {
      if (err) return res.status(500).json(err);
      let gearBonus = gear ? gear.stat_boost : 0;
      let baseStats = pet.strength + pet.agility + pet.intelligence + gearBonus;
      let petAttack = pet.level + baseStats / 10;
      let currentEnemyHP = providedEnemyHP ?? null;
      let currentPetHP = providedPetHP ?? null;
      let currentNPC = npc ?? null;
      const startBattle = (callback) => {
        if (currentNPC && currentEnemyHP !== null) {
          return callback();
        }
        const huntCost = 10;
        model.getSkillPointsByUserId(pet.user_id, (err, skillpoints) => {
          if (err) return res.status(500).json(err);
          if (skillpoints < huntCost) {
            return res.status(400).json({ message: "Not enough skill points to hunt" });
          }
          model.deduct(pet.user_id, huntCost, (err) => {
            if (err) return res.status(500).json(err);
            const difficulties = [{ level: "easy", npcHealth: 100 + (pet.level * 0.5), npcDamage: 5 + (pet.level * 0.2), rewardChance: 0.4, statBoost: 3, rarity: "Common" },{ level: "medium", npcHealth: 150 + (pet.level * 0.7), npcDamage: 10 + (pet.level * 0.3), rewardChance: 0.3, statBoost: 6, rarity: "Rare" },{ level: "hard", npcHealth: 200 + (pet.level * 0.9), npcDamage: 15 + (pet.level * 0.4), rewardChance: 0.2, statBoost: 10, rarity: "Epic" }];
            if (pet.level > 5) {difficulties.push({ level: "boss", npcHealth: 300 + (pet.level * 2), npcDamage: 20 + (pet.level * 0.5) , rewardChance: 0.1, statBoost: 20, rarity: "Legendary" });}
            currentNPC = difficulties[Math.floor(Math.random() * difficulties.length)];
            currentEnemyHP = currentNPC.npcHealth;
            currentPetHP = pet.energy + (pet.level * 10);
            callback();
          });
        });
      };
      const processRound = () => {
        const validMoves = ["rock", "paper", "scissors"];
        if (!validMoves.includes(move)) {
          return res.status(400).json({ message: "Invalid move" });
        }
        const enemyMove = validMoves[Math.floor(Math.random() * validMoves.length)];
        const rpsResult = (user, enemy) => {
          if (user === enemy) return "tie";
          if ((user === "rock" && enemy === "scissors") ||(user === "paper" && enemy === "rock") ||(user === "scissors" && enemy === "paper")) return "win";
          return "lose";
        };
        const outcome = rpsResult(move, enemyMove);
        const criticalHit = Math.random() < 0.2;
        if (criticalHit) petAttack *= 2;
        let damageToEnemy = 0;
        let damageToPet = 0;
        if (outcome === "win") {
          damageToEnemy = petAttack;
          damageToPet = currentNPC.npcDamage * 0.3;
        } else if (outcome === "tie") {
          damageToEnemy = petAttack * 0.5;
          damageToPet = currentNPC.npcDamage * 0.5;
        } else {
          damageToEnemy = 0;
          damageToPet = currentNPC.npcDamage * 0.7;
        }
        currentEnemyHP = Math.max(currentEnemyHP - damageToEnemy, 0);
        currentPetHP = Math.max(currentPetHP - damageToPet, 0);
        if (currentPetHP <= 0) {
          model.releaseGearByPetId(petId, (err) => {
            if (err) console.error("Error releasing gear:", err);
            model.deletePet(petId, (err) => {
              if (err) return res.status(500).json(err);
              return res.status(200).json({message: "💀 Your pet has died in battle and has been removed.",battleOver: true,petDied: true});
            });
          });
          return;
        }
        if (currentEnemyHP <= 0) {
          let reward = null;
          let rewardMsg = "";
          if (Math.random() < currentNPC.rewardChance) {
            reward = {type: "Hunt Reward Gear",rarity: currentNPC.rarity,stat_boost: currentNPC.statBoost};
            rewardMsg = `🏆 Reward: ${reward.type} (${reward.rarity}) with stat boost +${reward.stat_boost}!`;
            model.insertGear({type: reward.type,stat_boost: reward.stat_boost,rarity: reward.rarity,equipped_to: null,owner_id: pet.user_id,is_sold: false,price: null}, (err) => {
              if (err) console.error("Error inserting reward gear:", err);
              return res.status(200).json({message: `Enemy defeated! ${rewardMsg}`,battleOver: true,reward,currentEnemyHP,currentPetHP});
            });
          } else {
            return res.status(200).json({message: "🏆 Enemy defeated! No reward this time.",battleOver: true,reward: null,currentEnemyHP,currentPetHP});
          }
          return;
        }
        return res.status(200).json({message: `Round result: You played ${move} vs enemy played ${enemyMove} (${outcome}).`,battleOver: false,currentEnemyHP,currentPetHP,npc: currentNPC});
      };
      if (!npc || providedEnemyHP == null) {
        startBattle(() => processRound());
      } else {
        processRound();
      }
    });
  });
};

exports.listGearForSale = (req, res) => {
  const { gearId, price, userId } = req.body;
  if (!gearId || !price || !userId) {
    return res.status(400).json({ message: "Missing required fields: gearId, price, userId" });
  }
  model.getGearById(gearId, (err, gear) => {
    if (err) return res.status(500).json(err);
    if (!gear) return res.status(404).json({ message: "Gear not found" });
    if (gear.owner_id != userId) {
      return res.status(400).json({ message: "You can only list your own gear" });
    }
    if (gear.equipped_to) {
      return res.status(400).json({ message: "Cannot list equipped gear. Unequip it first." });
    }
    model.listGear(gearId, price, (err) => {
      if (err) return res.status(500).json(err);
      console.log("✅ Gear successfully listed for sale:", { gearId, price });
      res.status(200).json({ message: "Gear listed for sale successfully" });
    });
  });
};

exports.purchaseItem = (req, res) => {
  const { userId, petId, gearId } = req.body;
  if (!userId || !gearId) {return res.status(400).json({ message: "Missing required fields" });}
  model.getGearById(gearId, (err, gear) => {
    if (err) return res.status(500).json(err);
    if (!gear) return res.status(404).json({ message: "Gear not found" });
    if (gear.owner_id == userId) return res.status(400).json({ message: "You cannot buy your own gear" });
    if (!gear.price) return res.status(400).json({ message: "This gear is not for sale" });
    const cost = gear.price;
    model.getSkillPointsByUserId(userId, (err, skillpoints) => {
      if (err) return res.status(500).json(err);
      if (skillpoints < cost) return res.status(400).json({ message: "Not enough skill points" });
      model.deduct(userId, cost, (err) => {
        if (err) return res.status(500).json(err);
        const sellerId = gear.owner_id;
        const refundAmount = Math.floor(cost * 0.9);
        model.refundSkillPoints(sellerId, refundAmount, (err) => {
          if (err) return res.status(500).json(err);
          model.transferGearOwnership(gearId, userId, petId, (err) => {
            if (err) return res.status(500).json(err);
            model.logTransaction(userId, petId, gearId, cost, refundAmount, (err) => {
              if (err) return res.status(500).json(err);
              res.status(200).json({ message: "Item purchased successfully" });
            });
          });
        });
      });
    });
  });
};

exports.viewMarket = (req, res) => {
  model.getMarket((err, results) => {
    if (err) return res.status(500).json(err);
    const availableGear = results.filter(gear => !gear.equipped_to);
    res.status(200).json(availableGear);
  });
};

exports.viewUserGear = (req, res) => {
  const userId = req.params.id;
  model.getUserGear(userId, (err, results) => {
    if (err) return res.status(500).json(err);
    const updatedResults = results.map(gear => ({
      ...gear,
      is_equipped: gear.equipped_to !== null
    }));
    res.status(200).json(updatedResults);
  });
};

exports.equipGearToPet = (req, res) => {
  const { userId, petId, gearId } = req.body;
  model.getGearById(gearId, (err, gear) => {
    if (err) return res.status(500).json(err);
    if (!gear) return res.status(404).json({ message: "Gear not found" });
    if (gear.owner_id != userId) {
      return res.status(403).json({ message: "You can only equip your own gear" });
    }
    if (gear.equipped_to) {
      return res.status(400).json({ message: "Gear is already equipped to another pet" });
    }
    model.equipGear(gearId, petId, (err) => {
      if (err) return res.status(500).json(err);
      res.status(200).json({ message: "Gear equipped successfully!", statBoost: gear.stat_boost });
    });
  });
};

exports.unequipGearFromPet = (req, res) => {
  const { petId, gearId } = req.body;
  if (!petId || !gearId) {
    return res.status(400).json({ message: "Missing petId or gearId" });
  }
  model.getGearById(gearId, (err, gear) => {
    if (err) {
      console.error("Error fetching gear:", err);
      return res.status(500).json(err);
    }
    if (!gear) {
      console.warn("Gear not found");
      return res.status(404).json({ message: "Gear not found" });
    }
    if (!gear.equipped_to) {
      console.warn("Gear is not currently equipped");
      return res.status(400).json({ message: "This gear is not currently equipped to a pet." });
    }
    model.unequipGear(gearId, petId, (err) => {
      if (err) {
        console.error("Error unequipping gear:", err);
        return res.status(500).json(err);
      }
      res.status(200).json({ message: "Gear unequipped successfully!" });
    });
  });
};

exports.removeListing = (req, res) => {
  const gearId = req.params.gearId;
  const userId = req.body.userId;
  if (!gearId || !userId) {
    return res.status(400).json({ message: "Missing required parameters" });
  }
  model.getGearById(gearId, (err, gear) => {
    if (err) return res.status(500).json({ message: "Error fetching gear", error: err });
    if (!gear) return res.status(404).json({ message: "Gear not found" });
    if (gear.owner_id !== userId) {
      return res.status(403).json({ message: "You can only remove your own listings" });
    }
    model.removeGearListing(gearId, (err) => {
      if (err) return res.status(500).json({ message: "Error removing listing", error: err });
      res.status(200).json({ message: "Listing removed successfully" });
    });
  });
};