const mysql = require('mysql2/promise');
const databaseOptions = require('./databaseOptions');

// Create connection pool for MySQL 8
const pool = mysql.createPool({
  ...databaseOptions,
  database: process.env.DB_NAME || 'university_enrollment_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  multipleStatements: true, // Useful for running schema and seed scripts
});

// Test connection on application boot
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL Database:', process.env.DB_NAME || 'university_enrollment_db');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ MySQL Connection Failed:', error.message);
    console.error('👉 Make sure MySQL is running and verify credentials in backend/.env');
    return false;
  }
}

module.exports = {
  pool,
  testConnection,
};
