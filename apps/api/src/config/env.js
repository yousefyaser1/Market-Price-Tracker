import 'dotenv/config';

export const env = {
  port:       Number(process.env.PORT ?? 4000),
  mongoUri:   process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/mpt',
  jwtSecret:  process.env.JWT_SECRET ?? 'dev-secret-change-me',
  webOrigin:  process.env.WEB_ORIGIN ?? 'http://localhost:5173',
  nodeEnv:    process.env.NODE_ENV ?? 'development',
};
