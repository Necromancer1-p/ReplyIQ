import http from 'http';

import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { initSocket } from './realtime/socket.js';

const app = createApp();
const server = http.createServer(app);
initSocket(server);

server.listen(env.PORT, () => {
  logger.info(
    { source: 'server', port: env.PORT, env: env.NODE_ENV },
    `ReplyIQ backend listening on port ${env.PORT}`,
  );
});
