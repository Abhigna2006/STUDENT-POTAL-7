/**
 * Server Bootstrap Entrypoint
 * Handles process lifecycle, port binding, and graceful termination
 */
const http = require('http');
const app = require('./app');
const config = require('./config/env.config');
const { getDatabaseStats } = require('./database/db');

const server = http.createServer(app);

// Start listening
server.listen(config.port, () => {
  const dbStats = getDatabaseStats();
  console.log(`
=====================================================
🎓 STUDENT PORTAL BASE LAYER API RUNNING
=====================================================
🚀 Server Address:    http://localhost:${config.port}
🌐 Web Portal UI:     http://localhost:${config.port}/
🩺 API Health:        http://localhost:${config.port}${config.apiPrefix}/health
💾 Database Engine:   ${dbStats.engine}
📁 Database Storage:  ${dbStats.databaseFile} (${dbStats.sizeFormatted})
📡 Base API Route:    http://localhost:${config.port}${config.apiPrefix}
🔒 Environment:       ${config.env}
=====================================================
  `);
});

// Process-level error handling
process.on('uncaughtException', (err) => {
  console.error('💥 UNCAUGHT EXCEPTION! Shutting down gracefully...', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 UNHANDLED REJECTION! Shutting down gracefully...', reason);
  server.close(() => {
    process.exit(1);
  });
});

// Graceful Termination
const gracefulShutdown = (signal) => {
  console.log(`\n🛑 Received ${signal}. Closing HTTP server gracefully...`);
  server.close(() => {
    console.log('✅ HTTP server closed. Process terminating clean.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
