# Store Rating App

Express + MySQL backend, React frontend.

## Backend

    cd backend
    npm install
    copy .env.example to .env and fill in your MySQL details
    npm run setup
    npm start

`npm run setup` creates the database, the tables and an admin account:
admin@example.com / Admin@123

## Frontend

    cd frontend
    npm install
    npm run dev

Open http://localhost:3000

## Roles

- Admin: dashboard, add users and stores, filter and sort lists, view user details
- Normal user: sign up, search stores, rate from 1 to 5, change rating
- Store owner: see who rated the store and the average rating (create the owner and the store from the admin panel)
