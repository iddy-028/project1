const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'expenses.db');
const db = new sqlite3.Database(dbPath);

// Promisify query to match mysql2/promise API: db.query(sql, params) -> [rows, info]
db.query = function(sql, params = []) {
  return new Promise((resolve, reject) => {
    // Handle INSERT/UPDATE/DELETE
    const isWrite = /^\s*(INSERT|UPDATE|DELETE|REPLACE)\s+/i.test(sql);
    if (isWrite) {
      this.run(sql, params, function(err) {
        if (err) return reject(err);
        resolve([{
          insertId: this.lastID,
          affectedRows: this.changes
        }]);
      });
    } else {
      this.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        resolve([rows]);
      });
    }
  });
};

module.exports = db;
