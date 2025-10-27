import axios from 'axios';
import { Polygon, PolygonInput } from '../types/polygon';

const API_BASE_URL = '/api';

export const polygonAPI = {
  fetchAll: async (): Promise<Polygon[]> => {
    const response = await axios.get<Polygon[]>(`${API_BASE_URL}/polygons`);
    return response.data;
  },

  create: async (polygon: PolygonInput): Promise<Polygon> => {
    const response = await axios.post<Polygon>(`${API_BASE_URL}/polygons`, polygon);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axios.delete(`${API_BASE_URL}/polygons/${id}`);
  },
};
