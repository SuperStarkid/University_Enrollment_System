const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const ssl = process.env.DB_SSL === 'true'
  ? { ca: process.env.DB_SSL_CA }
  : undefined;

module.exports = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  ssl,
};
