import React, { useState, useEffect } from 'react';
import { PolygonCanvas } from './components/PolygonCanvas';
import { PolygonList } from './components/PolygonList';
import { Toast } from './components/Toast';
import { polygonAPI } from './services/api';
import { PolygonWithStatus } from './types/polygon';
import './App.css';

interface ToastMessage {
  message: string;
  type: 'success' | 'error' | 'info';
  id: number;
}

function App() {
  const [polygons, setPolygons] = useState<PolygonWithStatus[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [polygonName, setPolygonName] = useState('');
  const [canvasReady, setCanvasReady] = useState(false);
  const [polygonsLoading, setPolygonsLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { message, type, id }]);
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  // Load polygons only after canvas is ready
  useEffect(() => {
    if (canvasReady) {
      loadPolygons();
    }
  }, [canvasReady]);

  const loadPolygons = async () => {
    try {
      setPolygonsLoading(true);
      addToast('Loading polygons...', 'info');
      const data = await polygonAPI.fetchAll();
      setPolygons(data.map((p) => ({ ...p, status: 'saved' as const })));
      addToast('Polygons loaded successfully', 'success');
    } catch (error) {
      console.error('Error loading polygons:', error);
      addToast('Failed to load polygons', 'error');
    } finally {
      setPolygonsLoading(false);
    }
  };

  const handlePolygonComplete = (points: [number, number][]) => {
    if (!polygonName.trim()) {
      addToast('Please enter a polygon name first', 'error');
      return;
    }

    if (points.length < 3) {
      addToast('Polygon must have at least 3 points', 'error');
      return;
    }

    savePolygon(polygonName.trim(), points);
    setPolygonName('');
  };

  const savePolygon = async (name: string, points: [number, number][]) => {
    const tempId = `temp-${Date.now()}`;
    const tempPolygon: PolygonWithStatus = {
      id: -1,
      tempId,
      name,
      points,
      status: 'saving',
    };

    // Optimistic update
    setPolygons((prev) => [...prev, tempPolygon]);
    addToast(`Saving "${name}"...`, 'info');

    try {
      const savedPolygon = await polygonAPI.create({ name, points });
      
      // Replace temp polygon with saved one
      setPolygons((prev) =>
        prev.map((p) => (p.tempId === tempId ? { ...savedPolygon, status: 'saved' as const } : p))
      );
      addToast(`✓ "${name}" saved successfully`, 'success');
    } catch (error) {
      console.error('Error saving polygon:', error);
      
      // Mark as error
      setPolygons((prev) =>
        prev.map((p) => (p.tempId === tempId ? { ...p, status: 'error' as const } : p))
      );
      addToast(`Failed to save "${name}"`, 'error');
    }
  };

  const handleDelete = async (id: number) => {
    const polygon = polygons.find((p) => p.id === id);
    if (!polygon) return;

    if (!window.confirm(`Delete polygon "${polygon.name}"?`)) {
      return;
    }

    // Mark as deleting
    setPolygons((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'deleting' as const } : p))
    );
    addToast(`Deleting "${polygon.name}"...`, 'info');

    try {
      await polygonAPI.delete(id);
      
      // Remove from list
      setPolygons((prev) => prev.filter((p) => p.id !== id));
      addToast(`✓ "${polygon.name}" deleted`, 'success');
    } catch (error) {
      console.error('Error deleting polygon:', error);
      
      // Revert status
      setPolygons((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: 'saved' as const } : p))
      );
      addToast(`Failed to delete "${polygon.name}"`, 'error');
    }
  };

  const handleStartDrawing = () => {
    if (!polygonName.trim()) {
      addToast('Please enter a polygon name first', 'error');
      return;
    }
    setIsDrawing(true);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🚦 Notraffic - Polygon Manager</h1>
      </header>

      <div className="container">
        <div className="left-panel">
          <div className="controls">
            <h3>Draw New Polygon</h3>
            <input
              type="text"
              placeholder="Enter polygon name..."
              value={polygonName}
              onChange={(e) => setPolygonName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && polygonName.trim()) {
                  handleStartDrawing();
                }
              }}
              disabled={isDrawing}
              className="name-input"
            />
            <button
              onClick={handleStartDrawing}
              disabled={isDrawing || !polygonName.trim()}
              className="draw-button"
            >
              {isDrawing ? '✏️ Drawing...' : '✏️ Start Drawing'}
            </button>
            {isDrawing && (
              <button
                onClick={() => {
                  setIsDrawing(false);
                }}
                className="cancel-button"
              >
                Cancel Drawing
              </button>
            )}
            <p className="instructions">
              {isDrawing
                ? 'Click on the canvas to add points. Double-click or right-click to finish (min 3 points).'
                : 'Enter a name and click "Start Drawing" to begin.'}
            </p>
          </div>

          <PolygonList polygons={polygons} onDelete={handleDelete} />
        </div>

        <div className="right-panel">
          <PolygonCanvas
            polygons={polygons}
            onPolygonComplete={handlePolygonComplete}
            isDrawing={isDrawing}
            setIsDrawing={setIsDrawing}
            onCanvasReady={() => setCanvasReady(true)}
          />
        </div>
      </div>

      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}

export default App;