const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',       // your MySQL username
  password: 'your_password', // your MySQL password
  database: 'under100'
});

db.connect((err) => {
  if(err) {
    console.log('DB connection error:', err);
  } else {
    console.log('Connected to MySQL DB');
  }
});

module.exports = db;
