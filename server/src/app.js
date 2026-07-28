import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import authRouter from './features/auth/auth.route.js';
import usersRouter from './features/users/users.route.js';
import connectionsRouter from './features/connections/connections.route.js';
import notificationsRouter from './features/notifications/notifications.route.js';
import messagesRouter from './features/messages/messages.route.js';
import jobsRouter from './features/jobs/jobs.route.js';
import postsRouter from './features/posts/posts.route.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

// Render sits behind a reverse proxy; trust one hop so express-rate-limit reads the real client IP from X-Forwarded-For.
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL?.split(',') || ['http://localhost:5173'],
    credentials: true,
  })
);
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/api/v1/health', (_req, res) => {
  res.json({ success: true, message: 'API is running', data: null, statusCode: 200 });
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', usersRouter);
app.use('/api/v1/connections', connectionsRouter);
app.use('/api/v1/notifications', notificationsRouter);
app.use('/api/v1/messages', messagesRouter);
app.use('/api/v1/jobs', jobsRouter);
app.use('/api/v1/posts', postsRouter);

app.use(errorHandler);

export default app;
