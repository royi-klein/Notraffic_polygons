export interface Point {
  x: number;
  y: number;
}

export interface Polygon {
  id?: number;
  name: string;
  points: Point[];
}

export interface PolygonDTO {
  id: number;
  name: string;
  points: [number, number][];
}
