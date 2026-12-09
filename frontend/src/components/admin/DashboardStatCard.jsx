import React from 'react';

const DashboardStatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = '#f59e0b',
  badgeText,
  badgeType = 'neutral',
}) => {
  return (
    <div
      className="glass-card"
      style={{
        padding: '22px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
        <div>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8' }}>
            {title}
          </span>
          <h3
            style={{
              fontSize: '1.85rem',
              fontWeight: 800,
              color: '#ffffff',
              marginTop: '4px',
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            {value}
          </h3>
        </div>

        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            backgroundColor: `${color}18`,
            border: `1px solid ${color}35`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {Icon && <Icon size={22} color={color} />}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
        <span style={{ color: '#64748b' }}>{subtitle}</span>
        {badgeText && (
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '0.75rem',
              backgroundColor: badgeType === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
              color: badgeType === 'success' ? '#34d399' : '#fbbf24',
            }}
          >
            {badgeText}
          </span>
        )}
      </div>
    </div>
  );
};

export default DashboardStatCard;
