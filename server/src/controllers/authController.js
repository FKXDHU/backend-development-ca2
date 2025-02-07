const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const model = require('../models/userModel');

module.exports.registerUser = (req, res) => {
  if (!req.body.username || !req.body.email || !req.body.password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  const callbackGetUser = (error, results) => {
    if (error) {
      console.error("Error in getUserByUsername:", error);
      return res.status(500).json(error);
    } else if (results.length > 0) {
      return res.status(400).json({ message: "Username already exists" });
    } else {
      bcrypt.hash(req.body.password, 10, (err, hashedPassword) => {
        if (err) {
          console.error("Error hashing password:", err);
          return res.status(500).json(err);
        }
        const data = {username: req.body.username,email: req.body.email,password: hashedPassword};
        const callbackCreateUser = (err2) => {
          if (err2) {
            console.error("Error creating user:", err2);
            return res.status(500).json(err2);
          } else {
            res.status(201).json({ message: "User registered successfully" });
          }
        };
        model.createUser(data, callbackCreateUser);
      });
    }
  };
  model.getUserByUsername(req.body.username, callbackGetUser);
};

module.exports.loginUser = (req, res) => {
  if (!req.body.username || !req.body.password) {
    console.error("Missing fields:", req.body);
    return res.status(400).json({ message: "All fields are required" });
  }

  const callbackGetUser = (error, results) => {
    if (error) {
      console.error("Error in getUserByUsername:", error);
      return res.status(500).json(error);
    } else if (!results.length) {
      return res.status(401).json({ message: "Invalid username or password" });
    } else {
      const user = results[0];
      bcrypt.compare(req.body.password, user.password, (err, isMatch) => {
        if (err) {
          console.error("Error comparing passwords:", err);
          return res.status(500).json(err);
        } else if (!isMatch) {
          return res.status(401).json({ message: "Invalid username or password" });
        } else {
          const token = jwt.sign({ userId: user.user_id, username: user.username }, process.env.JWT_SECRET, {expiresIn: process.env.JWT_EXPIRES_IN || '12h',algorithm: process.env.JWT_ALGORITHM || 'HS384'});
          res.status(200).json({
            message: "Login successful",token,userId: user.user_id,username: user.username});
        }
      });
    }
  };

  model.getUserByUsername(req.body.username, callbackGetUser);
};