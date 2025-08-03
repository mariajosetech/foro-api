const db = require('./db');

// Crear tabla usuarios
db.schema.hasTable('usuarios').then(exists => {
  if (!exists) {
    return db.schema.createTable('usuarios', table => {
      table.increments('id').primary();
      table.string('nombre');
      table.string('email').unique();
      table.string('password');
    }).then(() => console.log('Tabla "usuarios" creada.'));
  }
});

// Crear tabla topicos
db.schema.hasTable('topicos').then(exists => {
  if (!exists) {
    return db.schema.createTable('topicos', table => {
      table.increments('id').primary();
      table.integer('usuarioId');
      table.string('titulo');
      table.string('curso');
      table.text('mensaje');
      table.timestamp('fecha').defaultTo(db.fn.now());
    }).then(() => console.log('Tabla "topicos" creada.'));
  }
});
