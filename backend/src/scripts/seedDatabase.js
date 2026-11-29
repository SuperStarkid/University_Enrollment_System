const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const databaseOptions = require('../config/databaseOptions');

async function seedDatabase({ schemaOnly = false, dataOnly = false } = {}) {
  console.log('🔄 Starting Database Schema & Seed Migration...');

  let connection;
  try {
    connection = await mysql.createConnection({
      ...databaseOptions,
      multipleStatements: true,
    });

    console.log('🔌 Connected to MySQL server.');

    const database = mysql.escapeId(process.env.DB_NAME || 'university_enrollment_db', true);
    if (dataOnly) {
      const seedSql = fs.readFileSync(path.join(__dirname, '../../../database/seed.sql'), 'utf8')
        .replace(/^USE `university_enrollment_db`;\r?\n/m, '');
      await connection.query(`USE ${database}`);
      await connection.beginTransaction();
      try {
        const [[{ existing }]] = await connection.query('SELECT EXISTS (SELECT 1 FROM users) AS existing');
        if (existing) {
          throw new Error('Demo SQL uses fixed IDs. Import requires an empty users table.');
        }
        await connection.query(seedSql);
        await connection.commit();
      } catch (error) {
        await connection.rollback();
        throw error;
      }
      console.log('Demo data imported without recreating the schema.');
      return;
    }

    await connection.query(`CREATE DATABASE IF NOT EXISTS ${database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await connection.query(`USE ${database}`);

    if (schemaOnly) {
      const [tables] = await connection.query('SHOW FULL TABLES');
      if (tables.length > 0) {
        throw new Error('Schema-only initialization requires an empty database.');
      }
    }

    const schemaPath = path.join(__dirname, '../../../database/schema.sql');
    const seedPath = path.join(__dirname, '../../../database/seed.sql');

    if (!fs.existsSync(schemaPath) || !fs.existsSync(seedPath)) {
      throw new Error('schema.sql or seed.sql not found in database/ directory');
    }

    // Keep the SQL files runnable from the MySQL CLI while targeting DB_NAME here.
    const schemaSql = fs.readFileSync(schemaPath, 'utf8')
      .replace(/^CREATE DATABASE IF NOT EXISTS `university_enrollment_db`[^;]*;\r?\n/m, '')
      .replace(/^USE `university_enrollment_db`;\r?\n/m, '');
    const seedSql = fs.readFileSync(seedPath, 'utf8')
      .replace(/^USE `university_enrollment_db`;\r?\n/m, '');

    // Clean up DELIMITER tokens for mysql2 driver execution
    console.log('📜 Applying database/schema.sql...');

    // Separate routine definitions from standard statements
    const cleanSql = schemaSql
      .replace(/DELIMITER\s+\$\$/gi, '')
      .replace(/DELIMITER\s+;/gi, '')
      .replace(/\$\$/g, ';');

    await connection.query(cleanSql);
    console.log('✅ Tables, foreign keys, views, triggers & stored procedure created successfully.');

    if (schemaOnly) return;

    console.log('🌱 Applying database/seed.sql...');
    await connection.query(seedSql);
    console.log('✅ Sample users, courses, prerequisites, assessments, and college records seeded!');

    console.log('\n================================================================');
    console.log('🎉 UNIVERSITY ENROLLMENT ENGINE DATABASE INITIALIZATION COMPLETE');
    console.log('================================================================');
    console.log('Default credentials for all users: password123\n');
    console.log('👨‍🏫 Educators:');
    console.log('   - Dr. Alan Turing:   alan.turing@university.edu');
    console.log('   - Dr. Ada Lovelace:  ada.lovelace@university.edu\n');
    console.log('👨‍🎓 Students:');
    console.log('   - John Doe:   john.doe@university.edu    (Passed CS101 with cert -> Can enroll in CS201)');
    console.log('   - Jane Smith: jane.smith@university.edu  (Failed CS101 final -> Ineligible for CS201)');
    console.log('   - Alex Kumar: alex.kumar@university.edu  (Freshman -> Prereqs locked)');
    console.log('================================================================\n');
  } catch (error) {
    console.error('❌ Database migration failed:', error.message);
    console.error('👉 Make sure MySQL is running and verify credentials in backend/.env');
    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

if (require.main === module) {
  seedDatabase({
    schemaOnly: process.argv.includes('--schema-only'),
    dataOnly: process.argv.includes('--data-only'),
  });
}

module.exports = seedDatabase;
