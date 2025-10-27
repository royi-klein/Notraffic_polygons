import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import axios from 'axios';
import App from '../App';

const mock = new MockAdapter(axios);

describe('Frontend UI Tests', () => {
  beforeEach(() => {
    mock.reset();
  });

  describe('App Component', () => {
    it('should render the app with title', () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      expect(screen.getByText(/Notraffic - Polygon Manager/i)).toBeInTheDocument();
    });

    it('should show loading canvas initially', () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      expect(screen.getByText('Loading canvas...')).toBeInTheDocument();
    });

    it('should load polygons after canvas is ready', async () => {
      const mockPolygons = [
        { id: 1, name: 'Test Polygon', points: [[100, 100], [200, 100], [200, 200]] }
      ];
      
      mock.onGet('/api/polygons').reply(200, mockPolygons);
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('Test Polygon')).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('should display polygon name input field', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        const input = screen.getByPlaceholderText(/Enter polygon name/i);
        expect(input).toBeInTheDocument();
      });
    });

    it('should display Start Drawing button', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Start Drawing/i })).toBeInTheDocument();
      });
    });

    it('should show error toast when API fails', async () => {
      mock.onGet('/api/polygons').reply(500);
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText(/Failed to load polygons/i)).toBeInTheDocument();
      });
    });
  });

  describe('Polygon Drawing', () => {
    it('should enable drawing mode when Start Drawing is clicked', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        const input = screen.getByPlaceholderText(/Enter polygon name/i);
        fireEvent.change(input, { target: { value: 'My Polygon' } });
      });
      
      const startButton = screen.getByRole('button', { name: /Start Drawing/i });
      fireEvent.click(startButton);
      
      expect(screen.getByRole('button', { name: /Cancel/i })).toBeInTheDocument();
    });

    it('should show canvas with correct dimensions', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        const canvas = document.querySelector('canvas');
        expect(canvas).toBeInTheDocument();
        expect(canvas?.width).toBe(1920);
        expect(canvas?.height).toBe(1080);
      });
    });
  });

  describe('Polygon List', () => {
    it('should display "No polygons yet" when list is empty', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('No polygons yet. Start drawing!')).toBeInTheDocument();
      });
    });

    it('should display polygon count', async () => {
      const mockPolygons = [
        { id: 1, name: 'Polygon 1', points: [[100, 100], [200, 100], [200, 200]] },
        { id: 2, name: 'Polygon 2', points: [[300, 300], [400, 300], [400, 400]] }
      ];
      
      mock.onGet('/api/polygons').reply(200, mockPolygons);
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('Polygons (2)')).toBeInTheDocument();
      });
    });

    it('should display polygon names in the list', async () => {
      const mockPolygons = [
        { id: 1, name: 'Zone A', points: [[100, 100], [200, 100], [200, 200]] },
        { id: 2, name: 'Zone B', points: [[300, 300], [400, 300], [400, 400]] }
      ];
      
      mock.onGet('/api/polygons').reply(200, mockPolygons);
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('Zone A')).toBeInTheDocument();
        expect(screen.getByText('Zone B')).toBeInTheDocument();
      });
    });

    it('should display delete button for each polygon', async () => {
      const mockPolygons = [
        { id: 1, name: 'Test', points: [[100, 100], [200, 100], [200, 200]] }
      ];
      
      mock.onGet('/api/polygons').reply(200, mockPolygons);
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Delete/i })).toBeInTheDocument();
      });
    });
  });

  describe('Polygon Deletion', () => {
    it('should delete polygon when delete button is clicked', async () => {
      const mockPolygons = [
        { id: 1, name: 'To Delete', points: [[100, 100], [200, 100], [200, 200]] }
      ];
      
      mock.onGet('/api/polygons').reply(200, mockPolygons);
      mock.onDelete('/api/polygons/1').reply(200, { message: 'Deleted' });
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('To Delete')).toBeInTheDocument();
      });
      
      const deleteButton = screen.getByRole('button', { name: /Delete/i });
      fireEvent.click(deleteButton);
      
      await waitFor(() => {
        expect(screen.queryByText('To Delete')).not.toBeInTheDocument();
      });
    });

    it('should show deleting status during deletion', async () => {
      const mockPolygons = [
        { id: 1, name: 'Test', points: [[100, 100], [200, 100], [200, 200]] }
      ];
      
      mock.onGet('/api/polygons').reply(200, mockPolygons);
      mock.onDelete('/api/polygons/1').reply(() => {
        return new Promise(resolve => {
          setTimeout(() => resolve([200, { message: 'Deleted' }]), 100);
        });
      });
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('Test')).toBeInTheDocument();
      });
      
      const deleteButton = screen.getByRole('button', { name: /Delete/i });
      fireEvent.click(deleteButton);
      
      await waitFor(() => {
        expect(screen.getByText(/Deleting/i)).toBeInTheDocument();
      });
    });

    it('should show error when deletion fails', async () => {
      const mockPolygons = [
        { id: 1, name: 'Test', points: [[100, 100], [200, 100], [200, 200]] }
      ];
      
      mock.onGet('/api/polygons').reply(200, mockPolygons);
      mock.onDelete('/api/polygons/1').reply(500);
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('Test')).toBeInTheDocument();
      });
      
      const deleteButton = screen.getByRole('button', { name: /Delete/i });
      fireEvent.click(deleteButton);
      
      await waitFor(() => {
        expect(screen.getByText(/Failed to delete/i)).toBeInTheDocument();
      });
    });
  });

  describe('Toast Notifications', () => {
    it('should show success toast when polygons load', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText(/Polygons loaded successfully/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form Validation', () => {
    it('should allow entering polygon name', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        const input = screen.getByPlaceholderText(/Enter polygon name/i) as HTMLInputElement;
        fireEvent.change(input, { target: { value: 'New Polygon' } });
        expect(input.value).toBe('New Polygon');
      });
    });

    it('should disable start drawing button when name is empty', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        const input = screen.getByPlaceholderText(/Enter polygon name/i) as HTMLInputElement;
        expect(input.value).toBe('');
      });
      
      const startButton = screen.getByRole('button', { name: /Start Drawing/i });
      expect(startButton).toBeDisabled();
    });
  });

  describe('Canvas Interaction', () => {
    it('should render canvas element', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        const canvas = document.querySelector('canvas');
        expect(canvas).toBeInTheDocument();
      });
    });

    it('should have correct cursor style when not drawing', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        const canvas = document.querySelector('canvas');
        expect(canvas).toHaveStyle({ cursor: 'default' });
      });
    });

    it('should change cursor to crosshair when drawing', async () => {
      mock.onGet('/api/polygons').reply(200, []);
      
      render(<App />);
      
      await waitFor(() => {
        const input = screen.getByPlaceholderText(/Enter polygon name/i);
        fireEvent.change(input, { target: { value: 'Test' } });
      });
      
      const startButton = screen.getByRole('button', { name: /Start Drawing/i });
      fireEvent.click(startButton);
      
      await waitFor(() => {
        const canvas = document.querySelector('canvas');
        expect(canvas).toHaveStyle({ cursor: 'crosshair' });
      });
    });
  });
});