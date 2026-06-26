import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';
import { env } from './config/env';
import { logger } from './config/logger';
import { prisma } from '@sass-pos/database';
import { AppError } from './utils/AppError';
import { errorHandler } from './middlewares/error.middleware';
import rootRoute from './routes/index.routes';
import authRoutes from './routes/auth.routes';
import planRoutes from './routes/plan.routes';
import addonRoutes from './routes/addon.routes';
import tenantRoutes from './routes/tenant.routes';
import permissionRoutes from './routes/permission.routes';
import roleRoutes from './routes/role.routes';
import branchRoutes from './routes/branch.routes';
import userRoutes from './routes/user.routes';
import platformSettingRoutes from './routes/platform-setting.routes';
import adminUserRoutes from './routes/admin-user.routes';
import tenantSettingRoutes from './routes/tenant-setting.routes';
import posDeviceRoutes from './routes/pos-device.routes';
import auditRoutes from './routes/audit.routes';
import sessionRoutes from './routes/session.routes';
import notificationRoutes from './routes/notification.routes';
import tenantPaymentRoutes from './routes/tenant-payment.routes';
import adminAnalyticsRoutes from './routes/admin-analytics.routes';
import userProfileRoutes from './routes/user-profile.routes';
import uploadRoutes from './routes/upload.routes';

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  morgan('dev', {
    stream: { write: (message) => logger.info(`🌐 HTTP ${message.trim()}`) },
  })
);

// Rate Limiters
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs
  message: { status: 'error', message: 'Too many requests, please try again later.' }
});

const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // Limit each IP to 20 requests per windowMs for auth routes
  message: { status: 'error', message: 'Too many auth requests, please wait 1 minute.' }
});

app.use(globalLimiter);

// Routes
app.use('/api/v1/', rootRoute);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/add-ons', addonRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/users', userRoutes);
app.use('/api/platform-settings', platformSettingRoutes);
app.use('/api/admin-users', adminUserRoutes);
app.use('/api/tenant-settings', tenantSettingRoutes);
app.use('/api/pos-devices', posDeviceRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/payments', tenantPaymentRoutes);
app.use('/api/admin/analytics', adminAnalyticsRoutes);
app.use('/api/users', userProfileRoutes); // Mount at /api/users to match /api/users/me
app.use('/api/upload', uploadRoutes);
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'OK',
      timestamp: new Date(),
      environment: env.NODE_ENV,
      services: { database: 'UP', api: 'UP' },
    });
  } catch (error) {
    logger.error('Health check database connection failed: %o', error);
    res.status(500).json({
      status: 'ERROR',
      services: { database: 'DOWN', api: 'UP' },
    });
  }
});

io.on('connection', (socket) => {
  logger.info(`🔌 Real-time client connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    logger.info(`❌ Real-time client disconnected: ${socket.id}`);
  });
});

app.use((req, res, next) => {
  next(new AppError(`API Endpoint Not Found: ${req.originalUrl}`, 404));
});

app.use(errorHandler);

server.listen(env.PORT, () => {
  logger.info(`🚀 SaaS POS Core API Server v1.0.0 running at http://localhost:${env.PORT}`);
  logger.info(`⚙️ Running on [${env.NODE_ENV}] Engine Mode`);
});