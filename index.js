const express = require('express');
const db = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
const PORT = 8080;
const SECRET = 'clave_secreta';

app.use(express.json());

// Middleware de autenticación
function autenticarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(403);

  jwt.verify(token, SECRET, (err, usuario) => {
    if (err) return res.sendStatus(403);
    req.usuario = usuario;
    next();
  });
}

// Registro de usuario
app.post('/registro', async (req, res) => {
  const { nombre, email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const [id] = await db('usuarios').insert({ nombre, email, password: hash });
  res.status(201).json({ id, nombre, email });
});

// Login de usuario
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const usuario = await db('usuarios').where({ email }).first();
  if (!usuario) return res.status(401).json({ error: 'Usuario no encontrado' });

  const valido = await bcrypt.compare(password, usuario.password);
  if (!valido) return res.status(401).json({ error: 'Contraseña incorrecta' });

  const token = jwt.sign({ id: usuario.id, nombre: usuario.nombre }, SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// Listar tópicos
app.get('/topicos', async (req, res) => {
  const topicos = await db('topicos').select('*');
  res.status(200).json(topicos);
});

// Crear tópico (requiere token)
app.post('/topicos', autenticarToken, async (req, res) => {
  const { titulo, curso, mensaje } = req.body;
  const usuarioId = req.usuario.id;

  if (!titulo || !curso || !mensaje) {
    return res.status(400).json({ error: 'Faltan campos' });
  }

  const [id] = await db('topicos').insert({ usuarioId, titulo, curso, mensaje });
  const nuevoTopico = await db('topicos').where({ id }).first();
  res.status(201).json(nuevoTopico);
});

// Eliminar tópico (requiere token)
app.delete('/topicos/:id', autenticarToken, async (req, res) => {
  const id = req.params.id;
  await db('topicos').where({ id }).del();
  res.status(200).json({ mensaje: 'Tópico eliminado' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
