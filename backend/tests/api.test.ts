import request from 'supertest';
import app from '../src/app';
import { initDatabase, closeDatabase } from '../src/db/connection';
import { getPool } from '../src/db/connection';
import { setupTestDatabase } from './setup';

// Test data
const validPolygon = {
  name: 'Test Zone',
  points: [[100, 100], [200, 100], [200, 200], [100, 200]]
};

const trianglePolygon = {
  name: 'Triangle',
  points: [[50, 50], [150, 50], [100, 150]]
};

describe('Polygon API Tests', () => {
  beforeAll(async () => {
    // Initialize database connection
    await initDatabase();
    // Setup test database schema
    await setupTestDatabase();
  });

  afterAll(async () => {
    // Clean up database connection
    await closeDatabase();
  });

  beforeEach(async () => {
    // Clean database before each test
    const pool = getPool();
    await pool.execute('DELETE FROM polygons');
  });

  describe('POST /api/polygons - Create Polygon', () => {
    it('should create a polygon and return it with ID', async () => {
      const startTime = Date.now();
      
      const response = await request(app)
        .post('/api/polygons')
        .send(validPolygon)
        .expect('Content-Type', /json/)
        .expect(201);

      const duration = Date.now() - startTime;

      // Verify response structure
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(validPolygon.name);
      expect(response.body.points).toEqual(validPolygon.points);

      // Verify 5-second delay
      expect(duration).toBeGreaterThanOrEqual(5000);
      expect(duration).toBeLessThan(6000);
    }, 10000);

    it('should create multiple polygons with unique IDs', async () => {
      const response1 = await request(app)
        .post('/api/polygons')
        .send(validPolygon)
        .expect(201);

      const response2 = await request(app)
        .post('/api/polygons')
        .send(trianglePolygon)
        .expect(201);

      expect(response1.body.id).toBeDefined();
      expect(response2.body.id).toBeDefined();
      expect(response2.body.id).not.toBe(response1.body.id);
    }, 15000);

    it('should reject polygon without name', async () => {
      const response = await request(app)
        .post('/api/polygons')
        .send({ points: [[100, 100], [200, 100], [200, 200]] })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Name is required');
    });

    it('should reject polygon with empty name', async () => {
      const response = await request(app)
        .post('/api/polygons')
        .send({ name: '   ', points: [[100, 100], [200, 100], [200, 200]] })
        .expect(400);

      expect(response.body.error).toContain('Name is required');
    });

    it('should reject polygon with less than 3 points', async () => {
      const response = await request(app)
        .post('/api/polygons')
        .send({ name: 'Invalid', points: [[100, 100], [200, 100]] })
        .expect(400);

      expect(response.body.error).toContain('at least 3 points');
    });

    it('should reject polygon with invalid point format', async () => {
      const response = await request(app)
        .post('/api/polygons')
        .send({ name: 'Invalid', points: [[100], [200, 100], [200, 200]] })
        .expect(400);

      expect(response.body.error).toContain('format [x, y]');
    });

    it('should reject polygon with non-numeric coordinates', async () => {
      const response = await request(app)
        .post('/api/polygons')
        .send({ name: 'Invalid', points: [['a', 'b'], [200, 100], [200, 200]] })
        .expect(400);

      expect(response.body.error).toContain('numeric coordinates');
    });

    it('should trim whitespace from polygon name', async () => {
      const response = await request(app)
        .post('/api/polygons')
        .send({ name: '  Trimmed Name  ', points: validPolygon.points })
        .expect(201);

      expect(response.body.name).toBe('Trimmed Name');
    }, 10000);
  });

  describe('GET /api/polygons - Fetch All Polygons', () => {
    it('should return empty array when no polygons exist', async () => {
      const startTime = Date.now();

      const response = await request(app)
        .get('/api/polygons')
        .expect('Content-Type', /json/)
        .expect(200);

      const duration = Date.now() - startTime;

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(0);

      // Verify 5-second delay
      expect(duration).toBeGreaterThanOrEqual(5000);
    }, 10000);

    it('should return all polygons in correct format', async () => {
      // Create two polygons first
      await request(app).post('/api/polygons').send(validPolygon);
      await request(app).post('/api/polygons').send(trianglePolygon);

      const response = await request(app)
        .get('/api/polygons')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(2);

      // Verify format of returned polygons
      response.body.forEach((polygon: any) => {
        expect(polygon).toHaveProperty('id');
        expect(polygon).toHaveProperty('name');
        expect(polygon).toHaveProperty('points');
        expect(Array.isArray(polygon.points)).toBe(true);
        
        // Verify points format [[x, y], ...]
        polygon.points.forEach((point: any) => {
          expect(Array.isArray(point)).toBe(true);
          expect(point).toHaveLength(2);
          expect(typeof point[0]).toBe('number');
          expect(typeof point[1]).toBe('number');
        });
      });
    }, 20000);

    it('should return polygons ordered by ID', async () => {
      await request(app).post('/api/polygons').send(validPolygon);
      await request(app).post('/api/polygons').send(trianglePolygon);

      const response = await request(app).get('/api/polygons').expect(200);

      expect(response.body[0].id).toBeLessThan(response.body[1].id);
    }, 20000);
  });

  describe('DELETE /api/polygons/:id - Delete Polygon', () => {
    it('should delete existing polygon', async () => {
      // Create a polygon first
      const createResponse = await request(app)
        .post('/api/polygons')
        .send(validPolygon);

      const polygonId = createResponse.body.id;
      const startTime = Date.now();

      // Delete it
      const deleteResponse = await request(app)
        .delete(`/api/polygons/${polygonId}`)
        .expect(200);

      const duration = Date.now() - startTime;

      expect(deleteResponse.body).toHaveProperty('message');
      expect(deleteResponse.body.message).toContain('deleted successfully');

      // Verify 5-second delay
      expect(duration).toBeGreaterThanOrEqual(5000);

      // Verify it's actually deleted
      const fetchResponse = await request(app).get('/api/polygons');
      expect(fetchResponse.body).toHaveLength(0);
    }, 20000);

    it('should return 404 for non-existent polygon', async () => {
      const response = await request(app)
        .delete('/api/polygons/99999')
        .expect(404);

      expect(response.body.error).toContain('not found');
    }, 10000);

    it('should reject invalid polygon ID', async () => {
      const response = await request(app)
        .delete('/api/polygons/invalid')
        .expect(400);

      expect(response.body.error).toContain('Invalid polygon ID');
    });

    it('should reject negative polygon ID', async () => {
      const response = await request(app)
        .delete('/api/polygons/-1')
        .expect(400);

      expect(response.body.error).toContain('Invalid polygon ID');
    });

    it('should only delete specified polygon', async () => {
      // Create two polygons
      const response1 = await request(app).post('/api/polygons').send(validPolygon);
      const response2 = await request(app).post('/api/polygons').send(trianglePolygon);

      // Delete first polygon
      await request(app)
        .delete(`/api/polygons/${response1.body.id}`)
        .expect(200);

      // Verify only second polygon remains
      const fetchResponse = await request(app).get('/api/polygons');
      expect(fetchResponse.body).toHaveLength(1);
      expect(fetchResponse.body[0].id).toBe(response2.body.id);
    }, 25000);
  });

  describe('Data Persistence', () => {
    it('should persist polygon after creation', async () => {
      // Create polygon
      const createResponse = await request(app)
        .post('/api/polygons')
        .send(validPolygon);

      const polygonId = createResponse.body.id;

      // Fetch and verify it exists
      const fetchResponse = await request(app).get('/api/polygons');
      
      const foundPolygon = fetchResponse.body.find((p: any) => p.id === polygonId);
      expect(foundPolygon).toBeDefined();
      expect(foundPolygon.name).toBe(validPolygon.name);
      expect(foundPolygon.points).toEqual(validPolygon.points);
    }, 15000);
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/polygons')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);
    });

    it('should return 404 for unknown routes', async () => {
      await request(app)
        .get('/api/unknown')
        .expect(404);
    });
  });
});