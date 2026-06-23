import { useState } from 'react';
import { ValidationIssue, ValidationSeverity } from '../types';

const SEV_CONFIG: Record<ValidationSeverity, { icon: string; color: string; bg: string }> = {
  error:   { icon: '✕', color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  warning: { icon: '⚠', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
  info:    { icon: 'ℹ', color: '#3b82f6', bg: 'rgba(59,130,246,0.08)' },
};

interface Props {
  issues: ValidationIssue[];
}

export default function ValidationBar({ issues }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  if (issues.length === 0) return null;

  const errors   = issues.filter(i => i.severity === 'error');
  const warnings = issues.filter(i => i.severity === 'warning');
  const infos    = issues.filter(i => i.severity === 'info');

  const topColor = errors.length > 0 ? '#ef4444' : warnings.length > 0 ? '#f59e0b' : '#3b82f6';

  return (
    <div
      className="no-print"
      style={{
        position: 'absolute',
        top: 10, left: 10, right: 10,
        zIndex: 10,
        background: 'rgba(12,12,18,0.96)',
        backdropFilter: 'blur(16px)',
        border: `1px solid ${topColor}44`,
        borderRadius: 10,
        boxShadow: `0 4px 24px rgba(0,0,0,0.5), 0 0 0 1px ${topColor}22`,
        overflow: 'hidden',
      }}
    >
      {/* Header bar */}
      <div
        onClick={() => setCollapsed(c => !c)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '7px 12px',
          cursor: 'pointer',
          userSelect: 'none',
          borderBottom: collapsed ? 'none' : `1px solid rgba(255,255,255,0.05)`,
        }}
      >
        {/* Summary chips */}
        {errors.length > 0 && (
          <Chip count={errors.length} label="Errori" color="#ef4444" />
        )}
        {warnings.length > 0 && (
          <Chip count={warnings.length} label="Avvisi" color="#f59e0b" />
        )}
        {infos.length > 0 && (
          <Chip count={infos.length} label="Info" color="#3b82f6" />
        )}
        <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>
          {collapsed ? '▼ espandi' : '▲ comprimi'}
        </span>
      </div>

      {/* Issue list */}
      {!collapsed && (
        <div style={{ maxHeight: 280, overflowY: 'auto', padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {issues.map(issue => {
            const cfg = SEV_CONFIG[issue.severity];
            const isOpen = expanded === issue.code;
            return (
              <div
                key={issue.code}
                onClick={() => setExpanded(isOpen ? null : issue.code)}
                style={{
                  background: isOpen ? cfg.bg : 'transparent',
                  border: `1px solid ${isOpen ? cfg.color + '30' : 'transparent'}`,
                  borderRadius: 7,
                  padding: '6px 9px',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ fontSize: 11, color: cfg.color, fontWeight: 700, flexShrink: 0 }}>
                    {cfg.icon}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-primary)', fontWeight: 600, flex: 1, lineHeight: 1.3 }}>
                    {issue.title}
                  </span>
                  {issue.norm && (
                    <span style={{ fontSize: 8, color: 'var(--text-muted)', fontFamily: 'monospace', flexShrink: 0, background: 'rgba(255,255,255,0.04)', padding: '1px 5px', borderRadius: 3 }}>
                      {issue.norm}
                    </span>
                  )}
                </div>
                {isOpen && (
                  <p style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.55, paddingLeft: 18 }}>
                    {issue.detail}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Chip({ count, label, color }: { count: number; label: string; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: `${color}18`, border: `1px solid ${color}30`, borderRadius: 5, padding: '2px 8px' }}>
      <span style={{ fontSize: 11, fontWeight: 800, color }}>{count}</span>
      <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{label}</span>
    </div>
  );
}
