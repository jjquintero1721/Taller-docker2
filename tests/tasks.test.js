// Mock de la base de datos — las pruebas no necesitan PostgreSQL real
jest.mock('../src/db', () => ({
  query: jest.fn()
}));

const request = require('supertest');
const pool = require('../src/db');
const { app } = require('../src/app');

beforeEach(() => {
  jest.clearAllMocks();
});

// ─── Prueba 1 ─────────────────────────────────────────────────────────────────
test('GET /tasks devuelve lista de tareas', async () => {
  pool.query.mockResolvedValueOnce({
    rows: [{ id: 1, title: 'Comprar leche', done: false }]
  });

  const res = await request(app).get('/tasks');

  expect(res.status).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
  expect(res.body[0].title).toBe('Comprar leche');
});

// ─── Prueba 2 ─────────────────────────────────────────────────────────────────
test('POST /tasks crea una tarea y retorna 201', async () => {
  pool.query.mockResolvedValueOnce({
    rows: [{ id: 2, title: 'Estudiar Docker', done: false }]
  });

  const res = await request(app)
    .post('/tasks')
    .send({ title: 'Estudiar Docker' });

  expect(res.status).toBe(201);
  expect(res.body.title).toBe('Estudiar Docker');
  expect(res.body.done).toBe(false);
});

// ─── Prueba 3 ─────────────────────────────────────────────────────────────────
test('POST /tasks retorna 400 si title está vacío', async () => {
  const res = await request(app).post('/tasks').send({});

  expect(res.status).toBe(400);
  expect(res.body.error).toBe('title is required');
});

// ─── Prueba 4 ─────────────────────────────────────────────────────────────────
test('DELETE /tasks/:id elimina una tarea existente', async () => {
  pool.query.mockResolvedValueOnce({
    rowCount: 1,
    rows: [{ id: 1, title: 'Comprar leche', done: false }]
  });

  const res = await request(app).delete('/tasks/1');

  expect(res.status).toBe(200);
  expect(res.body.message).toBe('Task deleted');
});

// ─── Prueba 5 ─────────────────────────────────────────────────────────────────
test('DELETE /tasks/:id retorna 404 si la tarea no existe', async () => {
  pool.query.mockResolvedValueOnce({ rowCount: 0, rows: [] });

  const res = await request(app).delete('/tasks/999');

  expect(res.status).toBe(404);
  expect(res.body.error).toBe('Task not found');
});

// ─── Prueba 6 (Parte 5) ───────────────────────────────────────────────────────
test('PATCH /tasks/:id alterna el estado done de una tarea', async () => {
  pool.query.mockResolvedValueOnce({
    rowCount: 1,
    rows: [{ id: 1, title: 'Estudiar Docker', done: true }]
  });

  const res = await request(app).patch('/tasks/1');

  expect(res.status).toBe(200);
  expect(res.body.done).toBe(true);
});
