import React from 'react';

const PALETTES = {
  'paneer-tikka': { base: '#d95b26', accent: '#f39c12', garnish: '#2ecc71', type: 'cubes' },
  seekh: { base: '#8c3b1e', accent: '#b8532a', garnish: '#27ae60', type: 'skewers' },
  kebab: { base: '#3d6b35', accent: '#5a8f49', garnish: '#f1c40f', type: 'patty' },
  fish: { base: '#c97a2b', accent: '#e6a145', garnish: '#2ecc71', type: 'fillet' },
  'butter-curry': { base: '#d35400', accent: '#f39c12', garnish: '#fef9e7', type: 'swirl' },
  'paneer-curry': { base: '#e06d2b', accent: '#f5b041', garnish: '#27ae60', type: 'swirl' },
  'rogan-josh': { base: '#8e241b', accent: '#b03a2e', garnish: '#f9e79f', type: 'swirl' },
  palak: { base: '#2e6930', accent: '#488b49', garnish: '#ffffff', type: 'swirl' },
  'dal-makhani': { base: '#5c2c16', accent: '#7e4226', garnish: '#fef5e7', type: 'swirl' },
  'dal-tadka': { base: '#d4ac0d', accent: '#f4d03f', garnish: '#c0392b', type: 'swirl' },
  'jeera-rice': { base: '#f7f3e8', accent: '#e8e0cc', garnish: '#6e4726', type: 'rice' },
  biryani: { base: '#f5d782', accent: '#d98829', garnish: '#27ae60', type: 'rice' },
  naan: { base: '#e6c79c', accent: '#c99b63', garnish: '#f9e79f', type: 'bread' },
  'garlic-naan': { base: '#e8cca2', accent: '#b8864b', garnish: '#27ae60', type: 'bread' },
  paratha: { base: '#d8ae74', accent: '#a87b3e', garnish: '#f7dc6f', type: 'bread' },
  'mango-lassi': { base: '#f39c12', accent: '#f8c471', garnish: '#c0392b', type: 'drink' },
  chaas: { base: '#f2f4f4', accent: '#d5dbdb', garnish: '#27ae60', type: 'drink' },
  raita: { base: '#eaf2f8', accent: '#d4e6f1', garnish: '#229954', type: 'drink' },
};

export function DishIllustration({ visual, size = 64 }) {
  const p = PALETTES[visual] || PALETTES['butter-curry'];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className="drop-shadow-md select-none"
      aria-hidden="true"
    >
      {/* Bowl / Plate Base */}
      <circle cx="40" cy="40" r="36" fill={p.base} stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
      <circle cx="40" cy="40" r="31" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="1.5" />

      {p.type === 'swirl' && (
        <>
          <path
            d="M22 40 C22 28, 36 22, 46 26 C56 30, 58 44, 48 52 C38 60, 24 52, 28 40"
            fill="none"
            stroke={p.accent}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.85"
          />
          <circle cx="44" cy="36" r="4" fill={p.garnish} opacity="0.9" />
          <circle cx="34" cy="44" r="3" fill={p.garnish} opacity="0.8" />
          <circle cx="46" cy="47" r="2.2" fill={p.garnish} opacity="0.75" />
        </>
      )}

      {p.type === 'cubes' && (
        <>
          <rect x="22" y="24" width="14" height="14" rx="3" fill={p.accent} transform="rotate(-10 29 31)" />
          <rect x="42" y="22" width="14" height="14" rx="3" fill="#f7dc6f" transform="rotate(12 49 29)" />
          <rect x="28" y="42" width="15" height="14" rx="3" fill={p.accent} transform="rotate(8 35 49)" />
          <rect x="45" y="41" width="13" height="13" rx="3" fill="#f5b041" transform="rotate(-15 51 47)" />
          <circle cx="39" cy="38" r="3" fill={p.garnish} />
          <circle cx="24" cy="46" r="2.5" fill={p.garnish} />
        </>
      )}

      {p.type === 'skewers' && (
        <>
          <rect x="18" y="28" width="44" height="8" rx="4" fill={p.accent} transform="rotate(-18 40 32)" />
          <rect x="18" y="44" width="44" height="8" rx="4" fill={p.accent} transform="rotate(-18 40 48)" />
          <circle cx="52" cy="24" r="3.5" fill={p.garnish} />
          <circle cx="28" cy="52" r="3" fill={p.garnish} />
        </>
      )}

      {p.type === 'patty' && (
        <>
          <circle cx="31" cy="32" r="10" fill={p.accent} />
          <circle cx="49" cy="34" r="10" fill={p.accent} />
          <circle cx="39" cy="49" r="10" fill={p.accent} />
          <circle cx="31" cy="32" r="2.5" fill={p.garnish} />
          <circle cx="49" cy="34" r="2.5" fill={p.garnish} />
          <circle cx="39" cy="49" r="2.5" fill={p.garnish} />
        </>
      )}

      {p.type === 'fillet' && (
        <>
          <ellipse cx="40" cy="36" rx="18" ry="9" fill={p.accent} transform="rotate(-20 40 36)" />
          <ellipse cx="42" cy="48" rx="15" ry="7" fill={p.accent} transform="rotate(12 42 48)" />
          <circle cx="28" cy="30" r="3" fill={p.garnish} />
        </>
      )}

      {p.type === 'rice' && (
        <>
          {[
            [28, 28], [42, 26], [52, 34], [24, 42], [38, 40],
            [48, 48], [32, 52], [44, 56], [56, 42], [34, 32],
          ].map(([cx, cy], idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx="4.5"
              ry="2"
              fill={idx % 3 === 0 ? p.garnish : p.accent}
              transform={`rotate(${idx * 37} ${cx} ${cy})`}
            />
          ))}
        </>
      )}

      {p.type === 'bread' && (
        <>
          <path
            d="M18 46 Q20 20 42 18 Q62 18 60 44 Q58 62 34 60 Q18 58 18 46 Z"
            fill={p.accent}
            stroke="#8d5b28"
            strokeWidth="1.5"
          />
          <circle cx="34" cy="34" r="3" fill="#6e3f16" opacity="0.55" />
          <circle cx="48" cy="42" r="4" fill="#6e3f16" opacity="0.45" />
          <circle cx="38" cy="48" r="2.5" fill={p.garnish} />
          <circle cx="45" cy="29" r="2" fill={p.garnish} />
        </>
      )}

      {p.type === 'drink' && (
        <>
          <circle cx="40" cy="40" r="24" fill={p.accent} opacity="0.85" />
          <circle cx="40" cy="40" r="14" fill="rgba(255,255,255,0.28)" />
          <circle cx="40" cy="40" r="3.5" fill={p.garnish} />
          <circle cx="47" cy="34" r="2" fill={p.garnish} />
        </>
      )}
    </svg>
  );
}
