import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';

import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

let io = null;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const payload = jwt.verify(token, env.JWT_SECRET);
      socket.data.userId = payload.userId;
      socket.data.tenantId = payload.tenantId;
      return next();
    } catch {
      return next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const tenantRoom = `tenant:${socket.data.tenantId}`;
    socket.join(tenantRoom);
    logger.info(
      { source: 'realtime/socket', tenantId: socket.data.tenantId },
      'Client connected to tenant room',
    );
  });

  return io;
}

export function emitToTenant(tenantId, event, payload) {
  if (!io) return;
  io.to(`tenant:${tenantId}`).emit(event, payload);
}
