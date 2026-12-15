import React from 'react';
import { ICON_SVG } from '../scene/icons';

export const ICON_SVG_SAFE = (name: string): string => ICON_SVG[name] ?? ICON_SVG['star'] ?? '';

export const Icon: React.FC<{ name: string; size: number; color: string }> = ({ name, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" style={{ color, display: 'block' }}
    dangerouslySetInnerHTML={{ __html: ICON_SVG[name] ?? ICON_SVG['star'] ?? '' }} />
);

/** A small vector mascot in the brand's accent colour. It looks toward where it is heading and squashes a little as it moves. */
export const Mascot: React.FC<{ x: number; y: number; color: string; look?: number; squash?: number; size?: number; wave?: number; wow?: boolean }> = ({ x, y, color, look = 1, squash = 0, size = 64, wave = 0, wow = false }) => {
  const sx = 1 + squash * 0.12, sy = 1 - squash * 0.12;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
      <ellipse cx={0} cy={size * 0.62} rx={size * 0.5} ry={size * 0.12} fill="#00000022" />
      <circle r={size / 2} fill={color} stroke="#fff" strokeWidth={6} />
      <circle cx={-size * 0.17 + look * 4} cy={-size * 0.06} r={size * 0.1} fill="#fff" />
      <circle cx={size * 0.17 + look * 4} cy={-size * 0.06} r={size * 0.1} fill="#fff" />
      <circle cx={-size * 0.17 + look * 6} cy={-size * 0.04} r={size * 0.05} fill="#14213d" />
      <circle cx={size * 0.17 + look * 6} cy={-size * 0.04} r={size * 0.05} fill="#14213d" />
      {wow
        ? <ellipse cx={0} cy={size * 0.2} rx={size * 0.09} ry={size * 0.12} fill="#fff" />
        : <path d={`M ${-size * 0.16} ${size * 0.14} Q 0 ${size * 0.3} ${size * 0.16} ${size * 0.14}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />}
      {wave > 0 && <g transform={`translate(${size * 0.5} ${-size * 0.05}) rotate(${-50 + Math.sin(wave * 9) * 28})`}><line x1={0} y1={0} x2={size * 0.42} y2={0} stroke="#fff" strokeWidth={9} strokeLinecap="round" /><circle cx={size * 0.46} cy={0} r={size * 0.09} fill={color} stroke="#fff" strokeWidth={5} /></g>}
    </g>
  );
};
