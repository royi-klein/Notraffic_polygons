import React from 'react';
import { PolygonWithStatus } from '../types/polygon';

interface PolygonListProps {
  polygons: PolygonWithStatus[];
  onDelete: (id: number) => void;
}

export const PolygonList: React.FC<PolygonListProps> = ({ polygons, onDelete }) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'saving':
        return <span style={styles.badge.saving}>⏳ Saving...</span>;
      case 'deleting':
        return <span style={styles.badge.deleting}>🗑️ Deleting...</span>;
      case 'error':
        return <span style={styles.badge.error}>❌ Error</span>;
      default:
        return <span style={styles.badge.saved}>✓ Saved</span>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'saving':
        return '⏳';
      case 'deleting':
        return '⌛';
      case 'error':
        return '❌';
      default:
        return '●';
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>Polygons ({polygons.length})</h2>
      
      {polygons.length === 0 ? (
        <p style={styles.empty}>No polygons yet. Start drawing!</p>
      ) : (
        <ul style={styles.list}>
          {polygons.map((polygon) => (
            <li
              key={polygon.id || polygon.tempId}
              style={{
                ...styles.listItem,
                opacity: polygon.status === 'deleting' ? 0.5 : 1,
              }}
            >
              <div style={styles.itemContent}>
                <span style={styles.icon}>{getStatusIcon(polygon.status)}</span>
                <span style={styles.name}>{polygon.name}</span>
                {getStatusBadge(polygon.status)}
              </div>
              <button
                onClick={() => onDelete(polygon.id)}
                disabled={polygon.status === 'deleting' || polygon.status === 'saving'}
                style={{
                  ...styles.deleteButton,
                  opacity: polygon.status === 'deleting' || polygon.status === 'saving' ? 0.5 : 1,
                  cursor: polygon.status === 'deleting' || polygon.status === 'saving' ? 'not-allowed' : 'pointer',
                }}
              >
                🗑️ Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    minHeight: '300px',
  },
  header: {
    margin: '0 0 15px 0',
    fontSize: '20px',
    color: '#333',
  },
  empty: {
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center' as const,
    marginTop: '40px',
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  listItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    marginBottom: '8px',
    backgroundColor: 'white',
    borderRadius: '6px',
    border: '1px solid #ddd',
    transition: 'opacity 0.3s',
  },
  itemContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flex: 1,
  },
  icon: {
    fontSize: '16px',
  },
  name: {
    fontSize: '16px',
    color: '#333',
    fontWeight: 500,
  },
  badge: {
    saved: {
      fontSize: '12px',
      color: '#00a86b',
      fontWeight: 500,
    },
    saving: {
      fontSize: '12px',
      color: '#ff9800',
      fontWeight: 500,
    },
    deleting: {
      fontSize: '12px',
      color: '#f44336',
      fontWeight: 500,
      textDecoration: 'line-through',
    },
    error: {
      fontSize: '12px',
      color: '#d32f2f',
      fontWeight: 500,
    },
  },
  deleteButton: {
    padding: '6px 12px',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    transition: 'background-color 0.2s',
  },
};
