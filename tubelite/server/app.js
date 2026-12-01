import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import routes from './routes/index.js';

const app = express();

// Allow the React app on any local port during development, plus CLIENT_URL when deployed
app.use(cors({
  origin: (origin, cb) => {
    const ok = !origin || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) || origin === process.env.CLIENT_URL;
    cb(null, ok);
  },
}));
app.use(express.json());

app.get('/', (req, res) => res.json({ app: 'TubeLite API', status: 'ok' }));
app.use('/api', routes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
  console.error(err);
  if (err.status) return res.status(err.status).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running at ${process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`}`)))
  .catch((e) => { console.error('DB connection failed:', e.message); process.exit(1); });