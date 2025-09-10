const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const userRoutes = require('./routes/users');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

const PORT = process.env.PORT || 5000;

// Track connected clients
const connectedClients = new Map();

// Helper functions for client management
const getClientInfo = (socket) => {
  return {
    id: socket.id,
    ip: socket.handshake.address,
    userAgent: socket.handshake.headers['user-agent'],
    referer: socket.handshake.headers.referer || 'Direct',
    connectedAt: new Date().toISOString(),
    lastActivity: new Date().toISOString()
  };
};

const broadcastClientsCount = () => {
  const count = connectedClients.size;
  io.emit('clients_count', { count, timestamp: new Date().toISOString() });
};

// Middleware
app.use(cors());
app.use(express.json());

// Middleware để truyền io instance vào routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/users', userRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server đang hoạt động',
    timestamp: new Date().toISOString()
  });
});

// Clients management endpoints
app.get('/api/clients', (req, res) => {
  const clients = Array.from(connectedClients.values());
  res.json({
    success: true,
    data: {
      count: clients.length,
      clients: clients,
      serverTime: new Date().toISOString()
    }
  });
});

app.get('/api/clients/count', (req, res) => {
  res.json({
    success: true,
    data: {
      count: connectedClients.size,
      timestamp: new Date().toISOString()
    }
  });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  // Lưu thông tin client
  const clientInfo = getClientInfo(socket);
  connectedClients.set(socket.id, clientInfo);

  console.log('🔌 Client kết nối:', socket.id, `(${connectedClients.size} clients)`);

  // Broadcast client connected event
  socket.broadcast.emit('client_connected', {
    client: clientInfo,
    totalClients: connectedClients.size
  });

  // Send clients count to all
  broadcastClientsCount();

  // Send current client info to the connected client
  socket.emit('connection_info', clientInfo);

  // Handle disconnect
  socket.on('disconnect', () => {
    connectedClients.delete(socket.id);
    console.log('🔌 Client ngắt kết nối:', socket.id, `(${connectedClients.size} clients)`);

    // Broadcast client disconnected event
    socket.broadcast.emit('client_disconnected', {
      clientId: socket.id,
      totalClients: connectedClients.size
    });

    // Send updated clients count
    broadcastClientsCount();
  });

  // Update last activity on any event
  socket.onAny(() => {
    const client = connectedClients.get(socket.id);
    if (client) {
      client.lastActivity = new Date().toISOString();
      connectedClients.set(socket.id, client);
    }
  });

  // Socket ready for realtime events
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Lỗi server:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Có lỗi xảy ra trên server'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint không tồn tại'
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server đang chạy trên port ${PORT}`);
  console.log(`📡 Socket.IO server sẵn sàng`);
});
