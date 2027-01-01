
import { createServer } from 'node:http';
import express from 'express';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import dns from 'node:dns';

import { auth } from './routes/auth.js';
import productRoutes from './routes/products.js';
import salesRoutes from './routes/sales.js';
import dashboardRoutes from './routes/dashboard.js';
import { errorHandler, verify } from './middleware.js';

dns.setServers(['10.222.49.4']);

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;

if (!MONGO_URI || !JWT_SECRET) {
  throw new Error('Set MONGO_URI and JWT_SECRET in server/.env');
}

const app = express();
const server = createServer(app);
const io = new Server(server);

io.use((socket, next) => {
  try {
    verify(socket.handshake.auth.token);
    next();
  } catch {
    next(new Error('unauthorized'));
  }
});

app.use(express.json());

app.use('/api/auth', auth);
app.use('/api/products', productRoutes(io));
app.use('/api/sales', salesRoutes(io));
app.use('/api/dashboard', dashboardRoutes());

app.use(errorHandler);

const startServer = async () => {
  try {
    console.log('Connecting to MongoDB...');

    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 15000
    });

    console.log('MongoDB connected successfully');

    server.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error('MongoDB connection failed!');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);

    if (error.reason?.servers) {
      for (const [host, serverInfo] of error.reason.servers) {
        console.log('Server:', host);
        console.log('Details:', serverInfo.error?.message);
      }
    }

    process.exit(1);
  }
};

startServer();
