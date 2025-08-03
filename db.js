const knex = require('knex');

const db = knex({
  client: 'sqlite3',
  connection: {
    filename: './foro.db'
  },
  useNullAsDefault: true
});

module.exports = db;
