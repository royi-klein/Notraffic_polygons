import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getPool } from './connection';
import { Polygon, PolygonDTO } from '../models/polygon';

// Delay time in milliseconds as per requirements
const DELAY_MS = 5000;

const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

export const createPolygon = async (polygon: Polygon): Promise<PolygonDTO> => {
  // Add delay as per requirements
  await sleep(DELAY_MS);

  const pool = getPool();
  
  // Convert points to array format [[x, y], ...] before storing
  const pointsArray: [number, number][] = polygon.points.map(p => [p.x, p.y]);
  const pointsJson = JSON.stringify(pointsArray);

  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO polygons (name, points) VALUES (?, ?)',
    [polygon.name, pointsJson]
  );

  return {
    id: result.insertId,
    name: polygon.name,
    points: pointsArray
  };
};

export const deletePolygon = async (id: number): Promise<boolean> => {
  // Add delay as per requirements
  await sleep(DELAY_MS);

  const pool = getPool();
  const [result] = await pool.execute<ResultSetHeader>(
    'DELETE FROM polygons WHERE id = ?',
    [id]
  );

  return result.affectedRows > 0;
};

export const fetchPolygons = async (): Promise<PolygonDTO[]> => {
  // Add delay as per requirements
  await sleep(DELAY_MS);

  const pool = getPool();
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT id, name, points FROM polygons ORDER BY id'
  );

  return rows.map(row => {
    // MySQL JSON columns are automatically parsed by mysql2 driver
    const points = typeof row.points === 'string' ? JSON.parse(row.points) : row.points;
    
    // Convert points from {x, y} objects to [x, y] arrays if needed
    const formattedPoints: [number, number][] = points.map((p: any) => {
      if (Array.isArray(p)) {
        return p as [number, number];
      }
      // Convert {x, y} object to [x, y] array
      return [p.x, p.y] as [number, number];
    });

    return {
      id: row.id,
      name: row.name,
      points: formattedPoints
    };
  });
};