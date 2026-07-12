import { createPortal } from 'react-dom';

/**
 * Reusable Modal component rendered via Portal with pure inline styles.
 * This bypasses all TailwindCSS interference.
 */
export default function Modal({ isOpen, onClose, title, size = 'md', children }) {
  if (!isOpen) return null;

  const maxW = { sm: '24rem', md: '32rem', lg: '42rem' }[size] || '32rem';

  return createPortal(
    <div style={overlayStyle} onClick={onClose}>
      <div style={{ ...cardStyle, maxWidth: maxW }} onClick={e => e.stopPropagation()}>
        {title && (
          <div style={headerStyle}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>{title}</h2>
            <button onClick={onClose} style={closeBtnStyle}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}

/** Pure inline overlay style */
const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  background: 'rgba(0, 0, 0, 0.7)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  zIndex: 99999,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1.5rem',
};

/** Pure inline card style */
const cardStyle = {
  background: '#0f172a',
  border: '1px solid rgba(59, 130, 246, 0.2)',
  borderRadius: '1rem',
  width: '100%',
  maxHeight: '85vh',
  overflowY: 'auto',
  padding: '1.75rem',
  boxShadow: '0 25px 60px -10px rgba(0,0,0,0.7), 0 0 40px rgba(59,130,246,0.06)',
};

const headerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: '1.5rem',
};

const closeBtnStyle = {
  background: 'none',
  border: 'none',
  color: '#64748b',
  cursor: 'pointer',
  padding: '0.375rem',
  borderRadius: '0.5rem',
  display: 'flex',
  alignItems: 'center',
};

/** Shared styles for form layouts inside modals */
export const modalStyles = {
  label: {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#94a3b8',
    marginBottom: '0.25rem',
  },
  row2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  row3: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '1rem',
  },
  formStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  buttonRow: {
    display: 'flex',
    gap: '0.75rem',
    paddingTop: '0.5rem',
  },
  cancelBtn: {
    flex: 1,
    padding: '0.625rem 1rem',
    borderRadius: '0.75rem',
    fontSize: '0.875rem',
    fontWeight: 500,
    cursor: 'pointer',
    background: 'transparent',
    border: '1px solid rgba(148,163,184,0.15)',
    color: '#94a3b8',
  },
  submitBtn: {
    flex: 1,
    padding: '0.625rem 1rem',
    borderRadius: '0.75rem',
    fontSize: '0.875rem',
    fontWeight: 500,
    cursor: 'pointer',
    border: 'none',
    background: 'linear-gradient(to right, #3b82f6, #2563eb)',
    color: 'white',
  },
  dangerBtn: {
    flex: 1,
    padding: '0.625rem 1rem',
    borderRadius: '0.75rem',
    fontSize: '0.875rem',
    fontWeight: 500,
    cursor: 'pointer',
    border: 'none',
    background: '#ef4444',
    color: 'white',
  },
  successBtn: {
    flex: 1,
    padding: '0.625rem 1rem',
    borderRadius: '0.75rem',
    fontSize: '0.875rem',
    fontWeight: 500,
    cursor: 'pointer',
    border: 'none',
    background: '#10b981',
    color: 'white',
  },
};
