require('dotenv').config();
console.log("JWT Secret Key:", process.env.JWT_SECRET);

const express = require('express');
const cors = require('cors');
const cron = require('node-cron'); 
const mainRoutes = require('./src/routes/mainRoutes');
const petModel = require('./src/models/petModel'); 

const app = express();
app.use(cors());
app.use(express.json());

app.use('/', mainRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

cron.schedule('* * * * *', () => {
    console.log("⏳ Running pet decay (TEST MODE - Every minute)");
    petModel.dailyDecayPets((error, results) => {
        if (error) {
        console.error("Error running pet decay:", error);
        }
    });
});