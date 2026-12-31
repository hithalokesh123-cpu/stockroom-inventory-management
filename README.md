# Stockroom: real-time inventory management

Small shops lose track of stock when several people update it. Stockroom shows one live stock list to everyone.

## Features
Register and log in (first account is admin), add products, add or remove stock, search, low-stock highlighting, activity history, live updates, admin-only delete.

## Technologies
MongoDB, Express, React (Vite), Node.js, Socket.IO, JWT, bcrypt.

## Architecture
React client -> REST API (Express) -> MongoDB. After a change, Socket.IO tells clients to reload.

## Run it from zero in VS Code (Windows, macOS or Linux)
1. Install Node.js LTS (20.6 or newer) from nodejs.org, and VS Code.
2. Database, either: create a free cluster at mongodb.com/atlas, add a database user, allow your IP, and copy the connection string; or install MongoDB Community Server locally.
3. Unzip, then in VS Code choose File > Open Folder > `inventory`.
4. In `server`, copy `.env.example` to `.env`. Set MONGO_URI (for Atlas, include `/inventory` before the `?`) and a long JWT_SECRET.
5. Terminal 1: `cd server`, `npm install`, `npm run dev`. Wait for "API running".
6. Terminal 2: `cd client`, `npm install`, `npm run dev`.
7. Open http://localhost:5173 and create an account.
8. To see live updates, open a second (private) window and register another user.
9. Optional test, with the server running: in a third terminal, `cd server`, `npm test`. It adds test records, so use a development database.

If PowerShell blocks npm, use a Command Prompt terminal. If MongoDB will not connect, check the URI, password and Atlas IP list.

## Known limitations
- Anyone can register as staff.
- Stock change and history entry are not saved in one transaction.
- History shows the latest 20 entries; no product editing or pagination.
- The login token is kept in localStorage.

## Screenshots
Add your own after running the app.

## AI development experience (Code0)
Fill in 3 to 5 tasks you actually did:

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| | | | |
