require('dotenv').config();

const cors = require('cors');
const express = require('express');

const { initializeDatabase } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const caseRoutes = require('./routes/caseRoutes');

const app = express();
const port = Number(process.env.PORT || 5000);
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  }),
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'orthopedic-clinic-api',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/cases', caseRoutes);

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    message: 'Something went wrong on the server.',
  });
});

initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Orthopedic clinic API listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start the server:', error);
    process.exit(1);
  });
