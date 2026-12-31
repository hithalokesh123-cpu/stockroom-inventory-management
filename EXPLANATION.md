# How it works

## One request, start to finish (removing stock)
1. `ProductTable.jsx` sends `PATCH /api/products/:id/stock` with `{ change: -2 }`.
2. Vite forwards `/api` to port 5000.
3. `requireAuth` checks the JWT token.
4. The route checks the amount, then runs one `findOneAndUpdate`: update only if `quantity >= 2`. Two users therefore cannot push stock below zero.
5. A `Movement` record is saved for history.
6. The server emits `inventory:changed`; every client reloads the list.

## Files
| File | Job |
|---|---|
| server/src/index.js | Starts Express, Socket.IO and MongoDB |
| server/src/models/index.js | User, Product, Movement schemas and validation |
| server/src/middleware.js | Token check and central error handler |
| server/src/routes/auth.js | Register, login, password hashing |
| server/src/routes/products.js | Product and stock APIs |
| server/test/smoke.test.js | Tests the main stock workflow |
| client/src/App.jsx | State, data loading, live connection |
| client/src/api.js | One wrapper around fetch |
| client/src/components | Login, add form, product table |

## Likely interview questions
- Why bcrypt? Passwords are stored as slow, salted hashes, never as plain text.
- What is JWT? A signed token that proves who is logged in, without server sessions.
- Why Socket.IO? The server can push changes without the client polling.
- Why reload after an event? Simpler and consistent; sending only the changed item would scale better.
- Where is authorisation? Delete checks `role === 'admin'` on the server, not just in the UI.
