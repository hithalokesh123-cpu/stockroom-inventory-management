import { createServer } from 'node:http';
import express from 'express';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { auth } from './routes/auth.js';
import productRoutes from './routes/products.js';
import salesRoutes from './routes/sales.js';
import dashboardRoutes from './routes/dashboard.js';
import { errorHandler, verify } from './middleware.js';
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET in server/.env');

const app = express();
const server = createServer(app);
const io = new Server(server);
io.use((socket, next) => {
  try { verify(socket.handshake.auth.token); next(); }
  catch { next(new Error('unauthorized')); }
});

app.use(express.json());
app.use('/api/auth', auth);
app.use('/api/products', productRoutes(io));
app.use('/api/sales', salesRoutes(io));
app.use('/api/dashboard', dashboardRoutes());
app.use(errorHandler);

mongoose.connect(process.env.MONGO_URI)
server.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
