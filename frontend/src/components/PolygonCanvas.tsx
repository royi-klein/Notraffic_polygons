import React, { useRef, useEffect, useState } from 'react';
import { PolygonWithStatus } from '../types/polygon';

interface PolygonCanvasProps {
  polygons: PolygonWithStatus[];
  onPolygonComplete: (points: [number, number][]) => void;
  isDrawing: boolean;
  setIsDrawing: (drawing: boolean) => void;
  onCanvasReady?: () => void;
}

const BACKGROUND_IMAGE = 'https://picsum.photos/1920/1080';

export const PolygonCanvas: React.FC<PolygonCanvasProps> = ({
  polygons,
  onPolygonComplete,
  isDrawing,
  setIsDrawing,
  onCanvasReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPoints, setCurrentPoints] = useState<[number, number][]>([]);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Load background image
  useEffect(() => {
    console.log('Starting image load:', BACKGROUND_IMAGE);
    const img = new Image();
    
    // Set a timeout in case the image never loads
    const timeout = setTimeout(() => {
      console.warn('Image loading timeout after 10s - using fallback');
      setImageError(true);
      setImageLoaded(true);
      
      // Notify parent even on error
      if (onCanvasReady) {
        onCanvasReady();
      }
    }, 10000); // 10 seconds timeout
    
    img.onload = () => {
      console.log('Image onload fired!');
      clearTimeout(timeout);
      imageRef.current = img;
      setImageLoaded(true);
      setImageError(false);
      
      // Notify parent that canvas is ready
      if (onCanvasReady) {
        onCanvasReady();
      }
    };
    
    img.onerror = (e) => {
      console.error('Image onerror fired:', e);
      clearTimeout(timeout);
      setImageError(true);
      setImageLoaded(true);
      
      // Notify parent even on error
      if (onCanvasReady) {
        onCanvasReady();
      }
    };

    // Load the image
    console.log('Setting img.src...');
    img.src = BACKGROUND_IMAGE;

    return () => {
      clearTimeout(timeout);
      img.onload = null;
      img.onerror = null;
    };
  }, []);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    if (!imageRef.current || imageError) {
      // Use gradient background
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#667eea');
      gradient.addColorStop(1, '#764ba2');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Add subtle grid overlay
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 100) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 100) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    } else {
      // Draw background image
      ctx.drawImage(imageRef.current, 0, 0, canvas.width, canvas.height);
    }

    // Draw saved polygons
    polygons.forEach((polygon) => {
      drawPolygon(ctx, polygon.points, getPolygonStyle(polygon.status));
    });

    // Draw current drawing polygon
    if (currentPoints.length > 0) {
      drawPolygon(ctx, currentPoints, {
        fillColor: 'rgba(255, 255, 0, 0.3)',
        strokeColor: 'rgba(255, 255, 0, 0.8)',
        lineWidth: 2,
        lineDash: [5, 5],
      });

      // Draw points
      currentPoints.forEach((point) => {
        ctx.beginPath();
        ctx.arc(point[0], point[1], 5, 0, 2 * Math.PI);
        ctx.fillStyle = 'yellow';
        ctx.fill();
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }
  }, [polygons, currentPoints, imageLoaded, imageError]);

  const getPolygonStyle = (status: string) => {
    switch (status) {
      case 'saving':
        return {
          fillColor: 'rgba(100, 150, 255, 0.2)',
          strokeColor: 'rgba(100, 150, 255, 0.6)',
          lineWidth: 2,
          lineDash: [10, 5],
        };
      case 'deleting':
        return {
          fillColor: 'rgba(255, 0, 0, 0.1)',
          strokeColor: 'rgba(255, 0, 0, 0.4)',
          lineWidth: 2,
          lineDash: [5, 5],
        };
      case 'error':
        return {
          fillColor: 'rgba(255, 0, 0, 0.2)',
          strokeColor: 'rgba(255, 0, 0, 0.8)',
          lineWidth: 2,
          lineDash: [],
        };
      default: // 'saved'
        return {
          fillColor: 'rgba(0, 200, 100, 0.3)',
          strokeColor: 'rgba(0, 200, 100, 0.8)',
          lineWidth: 2,
          lineDash: [],
        };
    }
  };

  const drawPolygon = (
    ctx: CanvasRenderingContext2D,
    points: [number, number][],
    style: {
      fillColor: string;
      strokeColor: string;
      lineWidth: number;
      lineDash: number[];
    }
  ) => {
    if (points.length < 2) return;

    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    points.forEach((point) => {
      ctx.lineTo(point[0], point[1]);
    });
    ctx.closePath();

    ctx.fillStyle = style.fillColor;
    ctx.fill();

    ctx.strokeStyle = style.strokeColor;
    ctx.lineWidth = style.lineWidth;
    ctx.setLineDash(style.lineDash);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    
    // Calculate the scale factor between displayed size and actual canvas size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    // Get click position relative to canvas and scale to actual canvas coordinates
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setCurrentPoints([...currentPoints, [x, y]]);
  };

  const handleCanvasDoubleClick = () => {
    if (currentPoints.length >= 3) {
      onPolygonComplete(currentPoints);
      setCurrentPoints([]);
      setIsDrawing(false);
    }
  };

  const handleCanvasRightClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (currentPoints.length >= 3) {
      onPolygonComplete(currentPoints);
      setCurrentPoints([]);
      setIsDrawing(false);
    }
  };

  if (!imageLoaded) {
    return (
      <div
        style={{
          width: '100%',
          maxWidth: '1920px',
          height: '600px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#f0f0f0',
          border: '2px solid #333',
          borderRadius: '4px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', marginBottom: '10px' }}>⏳</div>
          <div>Loading canvas...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        width={1920}
        height={1080}
        onClick={handleCanvasClick}
        onDoubleClick={handleCanvasDoubleClick}
        onContextMenu={handleCanvasRightClick}
        style={{
          border: '2px solid #333',
          cursor: isDrawing ? 'crosshair' : 'default',
          maxWidth: '100%',
          height: 'auto',
          display: 'block',
        }}
      />
      {isDrawing && currentPoints.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            background: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: 4,
            fontSize: 14,
          }}
        >
          Points: {currentPoints.length} | Double-click or right-click to finish
        </div>
      )}
    </div>
  );
};