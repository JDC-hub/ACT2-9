import React from 'react';
import { HeroClassId, SkillDef, SkillVfxPattern } from '../types/game';

export interface ActiveSkillVfx {
  id: number;
  color: string;
  element: SkillDef['element'];
  classType: HeroClassId;
  pattern?: SkillVfxPattern;
  hits: number;
  isUltimate: boolean;
  isCrit: boolean;
}

interface SkillBattleVfxProps {
  vfx: ActiveSkillVfx;
  heroAnchor: { x: number; y: number };
  enemyAnchor: { x: number; y: number };
}

function resolvePattern(vfx: ActiveSkillVfx): SkillVfxPattern {
  if (vfx.pattern) return vfx.pattern;
  if (vfx.isUltimate) return 'nova_cataclysm';
  if (vfx.element === 'Water') return 'glacial_prison';
  if (vfx.element === 'Fire') return 'ember_sweep';
  if (vfx.element === 'Earth') return 'monolith_eruption';
  if (vfx.element === 'Air') return 'tempest_vortex';
  if (vfx.element === 'Light') return 'holy_halo';
  return vfx.classType === 'mage' ? 'meteor_rain' : 'blade_arc';
}

/**
 * Pixelated non-linear skill VFX rendered in target-centric space:
 * glacial cages, binding iron chains, falling meteors, ground monoliths,
 * shadow blinks, holy halos, and cyclone slashes.
 */
export const SkillBattleVfx: React.FC<SkillBattleVfxProps> = ({
  vfx,
  heroAnchor,
  enemyAnchor,
}) => {
  const c = vfx.color;
  const pattern = resolvePattern(vfx);

  const renderTargetFormation = () => {
    switch (pattern) {
      case 'glacial_prison':
        return (
          <svg
            width={vfx.isUltimate ? 186 : 148}
            height={vfx.isUltimate ? 186 : 148}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-pixel-cage"
            style={{ filter: `drop-shadow(0 0 10px ${c})` }}
          >
            {/* Jagged Frost Spikes & Ice Cage Sealing Target */}
            <rect x="22" y="2" width="4" height="10" fill="#E0F2FE" />
            <rect x="14" y="6" width="4" height="12" fill="#38BDF8" />
            <rect x="30" y="6" width="4" height="12" fill="#38BDF8" />
            <rect x="8" y="16" width="6" height="20" fill="#0EA5E9" opacity="0.75" />
            <rect x="34" y="16" width="6" height="20" fill="#0EA5E9" opacity="0.75" />
            <rect x="14" y="14" width="20" height="22" fill="#BAE6FD" opacity="0.32" />
            <rect x="10" y="34" width="28" height="6" fill="#7DD3FC" />
            <rect x="6" y="38" width="36" height="4" fill="#E0F2FE" />
            {/* Crystalline crossbars */}
            <rect x="12" y="20" width="24" height="2" fill="#FFFFFF" opacity="0.9" />
            <rect x="23" y="10" width="2" height="28" fill="#FFFFFF" opacity="0.85" />
          </svg>
        );

      case 'chain_bind':
        return (
          <svg
            width={vfx.isUltimate ? 184 : 150}
            height={vfx.isUltimate ? 184 : 150}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-pixel-cage"
            style={{ filter: `drop-shadow(0 0 8px ${c})` }}
          >
            {/* Corner Iron Anchors & Converging Pixel Chain Links */}
            <rect x="4" y="6" width="5" height="5" fill="#94A3B8" />
            <rect x="39" y="6" width="5" height="5" fill="#94A3B8" />
            <rect x="4" y="37" width="5" height="5" fill="#64748B" />
            <rect x="39" y="37" width="5" height="5" fill="#64748B" />
            {[
              [8, 10],
              [12, 14],
              [16, 18],
              [20, 22],
              [28, 22],
              [32, 18],
              [36, 14],
              [36, 10],
              [8, 34],
              [12, 30],
              [16, 26],
              [28, 26],
              [32, 30],
              [36, 34],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <rect x={cx} y={cy} width="4" height="4" fill="#0B0E14" />
                <rect x={cx + 1} y={cy + 1} width="2" height="2" fill={idx % 2 === 0 ? '#E2E8F0' : c} />
              </g>
            ))}
            {/* Center Lock Sigil */}
            <rect x="19" y="19" width="10" height="10" fill="#0B0E14" />
            <rect x="21" y="21" width="6" height="6" fill={c} />
            <rect x="23" y="23" width="2" height="2" fill="#FEF08A" />
          </svg>
        );

      case 'meteor_rain':
        return (
          <svg
            width={vfx.isUltimate ? 196 : 164}
            height={vfx.isUltimate ? 196 : 164}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-pixel-meteor"
            style={{ filter: `drop-shadow(0 0 10px ${c})` }}
          >
            {/* Three Diagonal Pixel Meteors Dropping From Upper-Left */}
            {[
              { x: 6, y: 4 },
              { x: 20, y: 2 },
              { x: 30, y: 10 },
            ].map((m, idx) => (
              <g key={idx}>
                <rect x={m.x} y={m.y} width="3" height="3" fill={c} opacity="0.7" />
                <rect x={m.x + 3} y={m.y + 4} width="4" height="4" fill="#FB923C" />
                <rect x={m.x + 6} y={m.y + 8} width="7" height="7" fill="#0B0E14" />
                <rect x={m.x + 7} y={m.y + 9} width="5" height="5" fill={c} />
                <rect x={m.x + 8} y={m.y + 10} width="3" height="3" fill="#FEF08A" />
              </g>
            ))}
            {/* Crater Shockwave Pixels */}
            <rect x="8" y="38" width="32" height="4" fill={c} />
            <rect x="12" y="36" width="24" height="3" fill="#FEF08A" />
            <rect x="18" y="34" width="12" height="3" fill="#FFFFFF" />
          </svg>
        );

      case 'monolith_eruption':
        return (
          <svg
            width={vfx.isUltimate ? 186 : 154}
            height={vfx.isUltimate ? 186 : 154}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-pixel-erupt"
            style={{ filter: `drop-shadow(0 0 8px ${c})` }}
          >
            {/* Jagged Stone & Magma Pillars Erupting From Beneath Enemy */}
            <rect x="6" y="26" width="8" height="18" fill="#78350F" />
            <rect x="8" y="22" width="4" height="20" fill={c} />
            <rect x="19" y="10" width="10" height="34" fill="#451A03" />
            <rect x="21" y="8" width="6" height="34" fill={c} />
            <rect x="23" y="12" width="2" height="26" fill="#FEF08A" />
            <rect x="34" y="24" width="8" height="20" fill="#78350F" />
            <rect x="36" y="20" width="4" height="22" fill={c} />
            <rect x="2" y="42" width="44" height="4" fill="#FDE047" />
          </svg>
        );

      case 'shadow_blink':
        return (
          <svg
            width={vfx.isUltimate ? 184 : 154}
            height={vfx.isUltimate ? 184 : 154}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-sao-slash"
            style={{ filter: `drop-shadow(0 0 10px ${c})` }}
          >
            {/* Pixel Z-Step Cross-Slash & Shadow Afterimage Sparks */}
            <rect x="6" y="8" width="6" height="4" fill={c} />
            <rect x="12" y="12" width="8" height="4" fill="#FFFFFF" />
            <rect x="20" y="16" width="8" height="4" fill={c} />
            <rect x="28" y="20" width="8" height="4" fill="#FFFFFF" />
            <rect x="36" y="24" width="6" height="4" fill={c} />
            <rect x="36" y="10" width="6" height="4" fill={c} />
            <rect x="28" y="16" width="8" height="4" fill="#FFFFFF" />
            <rect x="18" y="24" width="10" height="4" fill={c} />
            <rect x="10" y="32" width="8" height="4" fill="#FFFFFF" />
            <rect x="4" y="38" width="6" height="4" fill={c} />
          </svg>
        );

      case 'holy_halo':
        return (
          <svg
            width={vfx.isUltimate ? 188 : 152}
            height={vfx.isUltimate ? 188 : 152}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-pixel-erupt"
            style={{ filter: `drop-shadow(0 0 10px ${c})` }}
          >
            {/* Descending Pixel Light Pillars + Concentric Halo */}
            <rect x="22" y="2" width="4" height="42" fill="#FFFFFF" opacity="0.9" />
            <rect x="18" y="6" width="12" height="34" fill={c} opacity="0.45" />
            <rect x="10" y="12" width="28" height="3" fill="#FEF08A" />
            <rect x="8" y="15" width="4" height="6" fill={c} />
            <rect x="36" y="15" width="4" height="6" fill={c} />
            <rect x="10" y="36" width="28" height="3" fill={c} />
            <rect x="6" y="39" width="36" height="3" fill="#FFFFFF" />
          </svg>
        );

      case 'tempest_vortex':
        return (
          <svg
            width={vfx.isUltimate ? 186 : 152}
            height={vfx.isUltimate ? 186 : 152}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-pixel-vortex"
            style={{ filter: `drop-shadow(0 0 9px ${c})` }}
          >
            {/* Spiraling Stepped Cyclone Bands Around Target */}
            <rect x="8" y="6" width="32" height="4" fill="#FFFFFF" />
            <rect x="6" y="10" width="8" height="6" fill={c} />
            <rect x="34" y="10" width="8" height="6" fill={c} />
            <rect x="12" y="16" width="24" height="4" fill={c} />
            <rect x="14" y="24" width="20" height="4" fill="#E0F2FE" />
            <rect x="16" y="32" width="16" height="4" fill={c} />
            <rect x="20" y="38" width="8" height="6" fill="#FFFFFF" />
          </svg>
        );

      case 'venom_burst':
        return (
          <svg
            width={vfx.isUltimate ? 178 : 146}
            height={vfx.isUltimate ? 178 : 146}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-sao-spark"
            style={{ filter: `drop-shadow(0 0 9px ${c})` }}
          >
            {/* Radiating Blight Spores & Splashes */}
            <rect x="18" y="18" width="12" height="12" fill={c} />
            <rect x="21" y="21" width="6" height="6" fill="#ECFCCB" />
            <rect x="8" y="8" width="6" height="6" fill={c} />
            <rect x="34" y="10" width="6" height="6" fill="#BEF264" />
            <rect x="10" y="34" width="6" height="6" fill="#BEF264" />
            <rect x="34" y="32" width="6" height="6" fill={c} />
            <rect x="22" y="4" width="4" height="8" fill={c} />
            <rect x="22" y="36" width="4" height="8" fill={c} />
          </svg>
        );

      case 'ember_sweep':
        return (
          <svg
            width={vfx.isUltimate ? 184 : 150}
            height={vfx.isUltimate ? 184 : 150}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-pixel-erupt"
            style={{ filter: `drop-shadow(0 0 10px ${c})` }}
          >
            {/* Rising Pixel Fire Plume Sweeping Around Target */}
            <rect x="20" y="4" width="8" height="8" fill="#FEF08A" />
            <rect x="14" y="12" width="20" height="10" fill={c} />
            <rect x="18" y="14" width="12" height="10" fill="#FDE047" />
            <rect x="8" y="22" width="32" height="14" fill="#EA580C" />
            <rect x="12" y="26" width="24" height="10" fill="#FEF08A" />
            <rect x="6" y="36" width="36" height="6" fill="#DC2626" />
          </svg>
        );

      case 'nova_cataclysm':
        return (
          <svg
            width="210"
            height="210"
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-sao-spark"
            style={{ filter: `drop-shadow(0 0 14px ${c})` }}
          >
            {/* Pixel Starburst Nova Ring & Cross Beams */}
            <rect x="21" y="2" width="6" height="44" fill={c} />
            <rect x="2" y="21" width="44" height="6" fill={c} />
            <rect x="23" y="4" width="2" height="40" fill="#FFFFFF" />
            <rect x="4" y="23" width="40" height="2" fill="#FFFFFF" />
            <rect x="10" y="10" width="28" height="28" fill={c} opacity="0.45" />
            <rect x="16" y="16" width="16" height="16" fill="#FEF08A" />
            <rect x="20" y="20" width="8" height="8" fill="#FFFFFF" />
            <rect x="8" y="8" width="4" height="4" fill="#FFFFFF" />
            <rect x="36" y="8" width="4" height="4" fill="#FFFFFF" />
            <rect x="8" y="36" width="4" height="4" fill="#FFFFFF" />
            <rect x="36" y="36" width="4" height="4" fill="#FFFFFF" />
          </svg>
        );

      case 'blade_arc':
      default:
        return (
          <svg
            width={vfx.isUltimate ? 182 : 146}
            height={vfx.isUltimate ? 182 : 146}
            viewBox="0 0 48 48"
            shapeRendering="crispEdges"
            className="pixelated animate-sao-slash"
            style={{ filter: `drop-shadow(0 0 9px ${c})` }}
          >
            {/* Stepped Pixel Crescent Cleave */}
            <rect x="6" y="36" width="6" height="6" fill={c} />
            <rect x="12" y="30" width="6" height="6" fill={c} />
            <rect x="18" y="24" width="6" height="6" fill="#FFFFFF" />
            <rect x="24" y="18" width="6" height="6" fill="#FFFFFF" />
            <rect x="30" y="12" width="6" height="6" fill={c} />
            <rect x="36" y="6" width="6" height="6" fill="#FFFFFF" />
            {(vfx.hits >= 2 || vfx.isUltimate) && (
              <>
                <rect x="8" y="8" width="6" height="6" fill={c} />
                <rect x="14" y="14" width="6" height="6" fill="#FFFFFF" />
                <rect x="28" y="28" width="6" height="6" fill="#FFFFFF" />
                <rect x="34" y="34" width="6" height="6" fill={c} />
              </>
            )}
          </svg>
        );
    }
  };

  return (
    <div key={vfx.id} className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      {/* Ultimate Stage Pulse */}
      {vfx.isUltimate && (
        <div
          className="absolute inset-0 opacity-25 animate-pulse"
          style={{ backgroundColor: c }}
        />
      )}

      {/* Pixel Rune Seal Beneath Hero */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 animate-sao-rune"
        style={{ left: `${heroAnchor.x}%`, top: `${heroAnchor.y}%` }}
      >
        <svg
          width={vfx.isUltimate ? 124 : 92}
          height={vfx.isUltimate ? 124 : 92}
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          className="pixelated"
          style={{ filter: `drop-shadow(0 0 8px ${c})` }}
        >
          <rect x="4" y="4" width="24" height="2" fill={c} />
          <rect x="4" y="26" width="24" height="2" fill={c} />
          <rect x="4" y="4" width="2" height="24" fill={c} />
          <rect x="26" y="4" width="2" height="24" fill={c} />
          <rect x="10" y="10" width="12" height="2" fill="#FFFFFF" />
          <rect x="10" y="20" width="12" height="2" fill="#FFFFFF" />
          <rect x="10" y="10" width="2" height="12" fill="#FFFFFF" />
          <rect x="20" y="10" width="2" height="12" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Target-Centered Non-Linear Pixel Skill Formation */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${enemyAnchor.x}%`, top: `${enemyAnchor.y}%` }}
      >
        {renderTargetFormation()}

        {/* Pixel Spark Burst Around Target */}
        <svg
          width="148"
          height="148"
          viewBox="0 0 48 48"
          shapeRendering="crispEdges"
          className="pixelated absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-sao-spark"
        >
          <rect x="4" y="8" width="4" height="4" fill="#FFFFFF" />
          <rect x="38" y="6" width="4" height="4" fill={c} />
          <rect x="4" y="36" width="4" height="4" fill={c} />
          <rect x="38" y="36" width="4" height="4" fill="#FFFFFF" />
          <rect x="22" y="2" width="4" height="4" fill="#FEF08A" />
          <rect x="22" y="42" width="4" height="4" fill={c} />
        </svg>
      </div>
    </div>
  );
};
