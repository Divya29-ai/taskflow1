<<<<<<< HEAD
# TaskFlow – Student Task Manager (MERN)

## Requirements
Node.js 20.6 or newer, and MongoDB Community Server running locally (or a MongoDB Atlas link).

## Run
Terminal 1:
    cd server
    npm install
    cp .env.example .env      (Windows: copy .env.example .env)
    npm run dev

Terminal 2:
    cd client
    npm install
    npm run dev

Open http://localhost:5173

## Build order and files
1. server/models.js – User and Task database schemas
2. server/server.js – register, login, token check, task routes
3. client/src/api.js – sends requests with the login token
4. client/src/App.jsx – shows Auth or Dashboard
5. client/src/Auth.jsx – register and login form
6. client/src/Dashboard.jsx – counts, task form, filters, list
7. client/src/index.css – Tailwind and shared button/input styles

## How it works
React calls /api/... -> Vite forwards it to Express (port 5000) -> Mongoose reads or writes MongoDB.
Passwords are hashed with bcrypt. Login returns a JWT, which the browser sends with each task request.
=======
# taskflow1
>>>>>>> 96af878f80902e386dd752e3baa6f1bb6b60714a
