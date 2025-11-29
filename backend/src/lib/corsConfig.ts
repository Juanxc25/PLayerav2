// backend/src/lib/corsConfig.ts
import { type CorsOptions } from 'cors';
import { env as _env } from './env';


const allowedOrigins = [
  'http://localhost:3000',    // frontend local
  'https://JerseysRaw.com',     // producción
  'https://www.JerseysRaw.com', // con www
];

export const corsOptions: CorsOptions = {
  origin: function (origin, callback) {
    // Permitir peticiones sin origen (como curl, postman)
    if (!origin) return callback(null, true);

    // Permitir origen si está en la lista
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      // Denegar origen no autorizado
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
};
