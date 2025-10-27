import '@testing-library/jest-dom';
import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock window.confirm (used in delete confirmation)
global.confirm = vi.fn(() => true);

// Mock window.alert (if needed)
global.alert = vi.fn();

// Mock HTMLCanvasElement methods
HTMLCanvasElement.prototype.getContext = () => {
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    clearRect: () => {},
    fillRect: () => {},
    drawImage: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    closePath: () => {},
    fill: () => {},
    stroke: () => {},
    arc: () => {},
    setLineDash: () => {},
    createLinearGradient: () => ({
      addColorStop: () => {},
    }),
  } as any;
};

// Mock Image
global.Image = class {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  src = '';
  
  constructor() {
    setTimeout(() => {
      if (this.onload) {
        this.onload();
      }
    }, 0);
  }
} as any;