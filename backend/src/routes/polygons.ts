import { Router, Request, Response } from 'express';
import { createPolygon, deletePolygon, fetchPolygons } from '../db/repository';
import { Polygon, Point } from '../models/polygon';

const router = Router();

// Create polygon
router.post('/polygons', async (req: Request, res: Response) => {
  try {
    const { name, points } = req.body;

    // Validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      res.status(400).json({ error: 'Name is required and must be a non-empty string' });
      return;
    }

    if (!Array.isArray(points) || points.length < 3) {
      res.status(400).json({ error: 'Points must be an array with at least 3 points' });
      return;
    }

    // Validate point format [[x, y], [x, y], ...]
    const validPoints = points.every(
      (point) => Array.isArray(point) && 
                 point.length === 2 && 
                 typeof point[0] === 'number' && 
                 typeof point[1] === 'number'
    );

    if (!validPoints) {
      res.status(400).json({ error: 'Each point must be in format [x, y] with numeric coordinates' });
      return;
    }

    // Convert to internal format
    const polygonPoints: Point[] = points.map(([x, y]) => ({ x, y }));
    const polygon: Polygon = {
      name: name.trim(),
      points: polygonPoints
    };

    const result = await createPolygon(polygon);
    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating polygon:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete polygon
router.delete('/polygons/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid polygon ID' });
      return;
    }

    const deleted = await deletePolygon(id);

    if (!deleted) {
      res.status(404).json({ error: 'Polygon not found' });
      return;
    }

    res.status(200).json({ message: 'Polygon deleted successfully' });
  } catch (error) {
    console.error('Error deleting polygon:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch all polygons
router.get('/polygons', async (req: Request, res: Response) => {
  try {
    const polygons = await fetchPolygons();
    res.status(200).json(polygons);
  } catch (error) {
    console.error('Error fetching polygons:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;