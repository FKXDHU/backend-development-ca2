const pool = require('../services/db');

exports.selectPetsByUserId = (userId, callback) => {
  const SQLSTATEMENT = `
  SELECT p.*, 
         COALESCE(g.type, 'None') AS equipped_gear 
  FROM Pets p 
  LEFT JOIN Gear g ON p.pet_id = g.equipped_to
  WHERE p.user_id = ?;
  `;
  pool.query(SQLSTATEMENT, [userId], callback)
};

exports.insertPet = (pet, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO Pets 
      (user_id, breed, rarity, level, experience, energy, hunger, happiness, strength, agility, intelligence, friendliness, is_defending)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, false)
  `;
  const values = [pet.user_id,pet.breed,pet.rarity,pet.level,pet.experience,pet.energy,pet.hunger,pet.happiness,pet.strength,pet.agility,pet.intelligence,pet.friendliness];
  pool.query(SQLSTATEMENT, values, callback);
};

exports.getSkillPointsByUserId = (userId, callback) => {
  const SQLSTATEMENT = `SELECT skillpoints FROM User WHERE user_id = ?`;
  pool.query(SQLSTATEMENT, [userId], (err, results) => {
    if (err) return callback(err);
    const points = results[0]?.skillpoints || 0;
    callback(null, points);
  });
};

exports.getSkillPointsById = (petId, callback) => {
  const SQLSTATEMENT = `
    SELECT u.skillpoints, p.user_id
    FROM Pets p
    JOIN User u ON p.user_id = u.user_id
    WHERE p.pet_id = ? LIMIT 1
  `;
  pool.query(SQLSTATEMENT, [petId], (err, results) => {
    if (err) return callback(err);
    const points = results[0]?.skillpoints || 0;
    const user = results[0]?.user_id;
    callback(null, points, user);
  });
};

exports.deduct = (userId, cost, callback) => {
  const SQLSTATEMENT = `UPDATE User SET skillpoints = skillpoints - ? WHERE user_id = ?`;
  pool.query(SQLSTATEMENT, [cost, userId], callback);
};

exports.interactWPet = (petId, actionType, callback) => {
  let SQLSTATEMENT;
  if (actionType === 'feed') {
    SQLSTATEMENT = `UPDATE Pets SET hunger = GREATEST(hunger - 20, 0), happiness = happiness + 10 WHERE pet_id = ?`;
  } else if (actionType === 'play') {
    SQLSTATEMENT = `UPDATE Pets SET energy = GREATEST(energy - 10, 0), happiness = happiness + 15 WHERE pet_id = ?`;
  } else if (actionType === 'train') {
    SQLSTATEMENT = `UPDATE Pets SET energy = GREATEST(energy - 20, 0), experience = experience + 10 WHERE pet_id = ?`;
  } else if (actionType === 'rest') {
    SQLSTATEMENT = `UPDATE Pets SET energy = LEAST(energy + 30, 100) WHERE pet_id = ?`;
  }
  pool.query(SQLSTATEMENT, [petId], callback);
};

exports.updatePetAfterHunt = (petId, statChanges, callback) => {
  const SQLSTATEMENT = `
    UPDATE Pets 
    SET energy = GREATEST(energy - ?, 0), 
        happiness = GREATEST(happiness - ?, 0), 
        hunger = LEAST(hunger + ?, 100),
        experience = experience + ?
    WHERE pet_id = ?
  `;
  pool.query(SQLSTATEMENT, [statChanges.energyCost, statChanges.happinessCost, statChanges.hungerIncrease, statChanges.xpGain, petId], callback);
};

exports.getPetDetails = (petId, callback) => {
  const SQLSTATEMENT = `SELECT * FROM Pets WHERE pet_id = ?`;
  pool.query(SQLSTATEMENT, [petId], (err, results) => {
    callback(err, results[0]);
  });
};

exports.getPetById = (petId, callback) => {
  const SQLSTATEMENT = `
    SELECT 
      p.pet_id, 
      p.level, 
      p.experience, 
      p.energy, 
      p.user_id, 
      p.strength + COALESCE(g.stat_boost, 0) AS strength,
      p.agility + COALESCE(g.stat_boost, 0) AS agility,
      p.intelligence + COALESCE(g.stat_boost, 0) AS intelligence,
      g.gear_id AS equipped_gear_id,
      g.type AS equipped_gear_type,
      g.stat_boost AS equipped_gear_boost
    FROM Pets p
    LEFT JOIN Gear g ON p.pet_id = g.equipped_to
    WHERE p.pet_id = ?
  `;

  pool.query(SQLSTATEMENT, [petId], (error, results) => {
    if (error) return callback(error);
    callback(null, results[0]);
  });
};

exports.deletePet = (petId, callback) => {
  const SQLSTATEMENT = `DELETE FROM Pets WHERE pet_id = ?`;
  pool.query(SQLSTATEMENT, [petId], callback);
};

exports.calculateSalePrice = (pet, callback) => {
  let basePrice;
  switch (pet.rarity) {
    case 'Common': basePrice = 50; break;
    case 'Rare': basePrice = 100; break;
    case 'Epic': basePrice = 200; break;
    case 'Legendary': basePrice = 500; break;
    default: basePrice = 50;
  }
  const salePrice = Math.floor(basePrice * pet.level * 0.75);
  callback(null, salePrice);
};

exports.levelUpPet = (petId, newLevel, newXP, newStats, callback) => {
  const SQLSTATEMENT = `
    UPDATE Pets 
    SET level = ?, 
        experience = ?, 
        strength = ?, 
        agility = ?, 
        intelligence = ?, 
        friendliness = ?, 
        energy = ? 
    WHERE pet_id = ?
  `;
  const values = [newLevel, newXP, newStats.strength, newStats.agility, newStats.intelligence, newStats.friendliness, newStats.energy, petId];
  pool.query(SQLSTATEMENT, values, (err, result) => {
    if (err) {
      console.error("SQLSTATEMENT Error in levelUpPet:", err);
      return callback(err);
    }
    console.log(`Pet ${petId} successfully leveled up to ${newLevel}`);
    callback(null, result);
  });
};

exports.insertGear = (gear, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO Gear (type, stat_boost, rarity, equipped_to, owner_id, is_sold, price)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  const values = [gear.type, gear.stat_boost, gear.rarity, gear.equipped_to, gear.owner_id, gear.is_sold, gear.price];
  pool.query(SQLSTATEMENT, values, callback);
};

exports.getGearById = (gearId, callback) => {
  const SQLSTATEMENT = `SELECT * FROM Gear WHERE gear_id = ?`;
  pool.query(SQLSTATEMENT, [gearId], (err, results) => {
    if (err) return callback(err);
    callback(null, results[0]);
  });
};

exports.listGear = (gearId, price, callback) => {
  const SQLSTATEMENT = `UPDATE Gear SET price = ? WHERE gear_id = ?`;
  pool.query(SQLSTATEMENT, [price, gearId], callback);
};

exports.transferGearOwnership = (gearId, newOwnerId, petId, callback) => {
  const SQLSTATEMENT = `UPDATE Gear SET owner_id = ?, price = NULL, equipped_to = ? WHERE gear_id = ?`;
  pool.query(SQLSTATEMENT, [newOwnerId, petId || null, gearId], callback);
};

exports.logTransaction = (userId, petId, gearId, skillPointsSpent, skillPointsEarned, callback) => {
  const SQLSTATEMENT = `
    INSERT INTO TransactionLog (userId, petId, gearId, skillPointsSpent, skillPointsEarned, purchaseDate)
    VALUES (?, ?, ?, ?, ?, NOW())
  `;
  pool.query(SQLSTATEMENT, [userId, petId, gearId, skillPointsSpent, skillPointsEarned], callback);
};

exports.getUserGear = (userId, callback) => {
  const SQLSTATEMENT = `
    SELECT gear_id, type, stat_boost, rarity, price, equipped_to
    FROM Gear
    WHERE owner_id = ?
    ORDER BY gear_id DESC
  `;
  pool.query(SQLSTATEMENT, [userId], callback);
};

exports.refundSkillPoints = (userId, amount, callback) => {
  const SQLSTATEMENT = `UPDATE User SET skillpoints = skillpoints + ? WHERE user_id = ?`;
  pool.query(SQLSTATEMENT, [amount, userId], callback);
};

exports.releaseGearByPetId = (petId, callback) => {
  const SQLSTATEMENT = `UPDATE Gear SET equipped_to = NULL WHERE equipped_to = ?`;
  pool.query(SQLSTATEMENT, [petId], (err) => {
    if (err) return callback(err);
    exports.getPetById(petId, (err, pet) => {
      if (err) return callback(err);
      callback(null, pet); 
    });
  });
};

module.exports.dailyDecayPets = (callback) => {
  const SQLSTATEMENTSTATEMENT = `UPDATE Pets SET hunger = LEAST(hunger + 10, 100),happiness = GREATEST(happiness - 10, 0),energy = LEAST(energy + 10, 100)`;
  pool.query(SQLSTATEMENTSTATEMENT, callback);
};

exports.equipGear = (gearId, petId, callback) => {
  const SQLSTATEMENT = `
    UPDATE Gear 
    SET equipped_to = ? 
    WHERE gear_id = ?;
  `;
  pool.query(SQLSTATEMENT, [petId, gearId], (err) => {
    if (err) return callback(err);
    const gearStatSQLSTATEMENT = `SELECT stat_boost FROM Gear WHERE gear_id = ?`;
    pool.query(gearStatSQLSTATEMENT, [gearId], (err, results) => {
      if (err) return callback(err);
      if (results.length === 0) return callback(new Error("Gear not found"));
      const statBoost = results[0].stat_boost;
      const updateStatsSQLSTATEMENT = `
        UPDATE Pets 
        SET strength = strength + ?, 
            agility = agility + ?, 
            intelligence = intelligence + ? 
        WHERE pet_id = ?;
      `;
      pool.query(updateStatsSQLSTATEMENT, [statBoost, statBoost, statBoost, petId], callback);
    });
  });
};

exports.unequipGear = (gearId, petId, callback) => {
  const gearStatSQL = `SELECT stat_boost FROM Gear WHERE gear_id = ? AND equipped_to = ?`;
  pool.query(gearStatSQL, [gearId, petId], (err, results) => {
    if (err) {
      console.error("SQL Error fetching gear:", err);
      return callback(err);
    }
    if (results.length === 0) {
      console.warn("⚠️ Gear not found or not equipped to this pet.");
      return callback(new Error("Gear not found or not equipped"));
    }
    const statBoost = results[0].stat_boost;
    const updateStatsSQL = `
      UPDATE Pets 
      SET strength = GREATEST(strength - ?, 10), 
          agility = GREATEST(agility - ?, 10), 
          intelligence = GREATEST(intelligence - ?, 10) 
      WHERE pet_id = ?;
    `;
    pool.query(updateStatsSQL, [statBoost, statBoost, statBoost, petId], (err) => {
      if (err) {
        console.error("SQL Error updating pet stats:", err);
        return callback(err);
      }
      const unequipSQL = `UPDATE Gear SET equipped_to = NULL WHERE gear_id = ?`;
      pool.query(unequipSQL, [gearId], (err) => {
        if (err) {
          console.error("SQL Error updating gear table:", err);
          return callback(err);
        }
        callback(null, { message: "Gear unequipped successfully!" });
      });
    });
  });
};

exports.getMarket = (callback) => {
  const SQLSTATEMENT = `
    SELECT g.*, 
           CASE WHEN g.equipped_to IS NOT NULL THEN 'Equipped' ELSE 'Available' END AS equip_status
    FROM Gear g
    WHERE g.price IS NOT NULL AND g.is_sold = false;
  `;
  pool.query(SQLSTATEMENT, (err, results) => {
    if (err) return callback(err);
    callback(null, results);
  });
};

exports.getEquippedGearByPetId = (petId, callback) => {
  const SQLSTATEMENT = `SELECT * FROM Gear WHERE equipped_to = ? LIMIT 1`;
  pool.query(SQLSTATEMENT, [petId], (err, results) => {
      if (err) return callback(err);
      if (results.length > 0) {
          return callback(null, results[0]);
      }
      return callback(null, null);
  });
};

exports.applyGearBoost = (petId, callback) => {
  const SQLSTATEMENT = `
    SELECT p.strength + COALESCE(g.stat_boost, 0) AS strength,
           p.agility + COALESCE(g.stat_boost, 0) AS agility,
           p.intelligence + COALESCE(g.stat_boost, 0) AS intelligence
    FROM Pets p
    LEFT JOIN Gear g ON p.pet_id = g.equipped_to
    WHERE p.pet_id = ?
  `;
  pool.query(SQLSTATEMENT, [petId], (err, results) => {
    if (err) return callback(err);
    callback(null, results[0]);
  });
};

exports.removeGearListing = (gearId, callback) => {
  const SQLSTATEMENT = "UPDATE Gear SET price = NULL WHERE gear_id = ?";
  pool.query(SQLSTATEMENT, [gearId], callback);
};