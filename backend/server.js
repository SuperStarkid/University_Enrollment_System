const path = require('path');
const express = require('express');
const cors = require('cors');
const { pool, testConnection } = require('./src/config/db');

const authRoutes = require('./src/routes/authRoutes');
const courseRoutes = require('./src/routes/courseRoutes');
const enrollmentRoutes = require('./src/routes/enrollmentRoutes');
const assessmentRoutes = require('./src/routes/assessmentRoutes');
const collegeRoutes = require('./src/routes/collegeRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const educatorRoutes = require('./src/routes/educatorRoutes');
const analyticsLabRoutes = require('./src/routes/analyticsLabRoutes');
const certificateRoutes = require('./src/routes/certificateRoutes');
const domainRoutes = require('./src/routes/domainRoutes');

if (process.env.VERCEL && (!process.env.JWT_SECRET ||
  process.env.JWT_SECRET === 'super_secret_university_enrollment_jwt_key_2026')) {
  throw new Error('Set a unique JWT_SECRET in the Vercel project environment.');
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/college', collegeRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/educator', educatorRoutes);
app.use('/api/analytics-lab', analyticsLabRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/domains', domainRoutes);

// System Health Check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1 FROM users LIMIT 1');
  } catch (error) {
    console.error('Database health check failed:', error.code || error.message);
    return res.status(503).json({ status: 'unavailable' });
  }

  return res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'University Course Enrollment & Prerequisite Engine API',
  });
});

app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found.' });
});

const frontendDir = path.resolve(__dirname, '../frontend/dist');
app.use(express.static(frontendDir));
app.get('/login', (req, res, next) => {
  res.sendFile(path.join(frontendDir, 'index.html'), (error) => {
    if (error) next(error);
  });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected error occurred on the server.',
  });
});

// Start Express Server
if (require.main === module && !process.env.VERCEL) {
  app.listen(PORT, async () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    await testConnection();
  });
}

module.exports = app;
