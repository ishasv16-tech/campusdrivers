# Campus Drivers

campus-drivers/
  frontend/   React + Tailwind website (already built into frontend/dist)
  backend/    Express + MongoDB server (also serves the website)

## Run
1. Start MongoDB (Windows service)
2. cd backend
3. npm install
4. npm start
5. Open http://localhost:5050

Accounts are saved in MongoDB: database campus_drivers, collection users.
Database settings: backend/.env
