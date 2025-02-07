# BED CA2

## 📌 Overview
**BED CA2** is a backend application built with Node.js and Express that manages user fitness challenges, virtual pets, and in-app transactions. It provides APIs for tracking challenge progress, managing gear, handling battles, and logging transactions.

## 🛠️ Tech Stack
- **Backend:** Node.js, Express.js  
- **Database:** MySQL with MySQL2  
- **Environment Management:** dotenv  
- **Development Tools:** nodemon  

## 📂 Project Structure
/bed-ca2
├── controllers/       # Handles business logic
├── models/           # Defines database schemas
├── routes/           # API route handlers
├── middleware/       # Custom middleware functions
├── config/          # Configuration files (DB, dotenv, etc.)
├── public/          # Static files
├── server.js        # Entry point for the server
├── package.json     # Project dependencies

## 🚀 Installation & Setup
### Prerequisites
- Install [Node.js](https://nodejs.org/)
- Install MySQL

### Steps
1. **Clone the repository**  
   ```bash
   git clone https://github.com/ST0503-BED/bed-ca2-FKXDHU.git
   cd bed-ca2-FKXDHU
   npm install
   DB_HOST=your_db_host
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
node migrate.js
npm start

The API will run at http://localhost:3000.

📡 API Endpoints

Method	Endpoint	Description
GET	/challenges	Fetch available challenges
POST	/challenges/join	Join a challenge
PUT	/challenges/complete	Mark a challenge as completed
GET	/pets	Get user pets
POST	/pets/adopt	Adopt a new pet
GET	/gear	Retrieve gear information
GET	/battle	Start a battle
POST	/transaction	Log a transaction

🔧 Development & Debugging
	•	Run with auto-reload:

    npm run dev

Check for linting issues:
npm run lint

🤝 Contributing

Contributions are welcome! If you’d like to improve BED CA2, follow these steps:
	1.	Fork the repository
	2.	Create a new branch (feature-branch)
	3.	Commit your changes
	4.	Push and submit a pull request

📜 License

This project is licensed under the MIT License.

Save this as `README.md` in your repository. Let me know if you need any modifications! 🚀