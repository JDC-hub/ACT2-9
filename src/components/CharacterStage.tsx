import React from 'react';
import {
  ArrowUp,
  BookOpen,
  Lock,
  Music,
  Plus,
  Search,
  Shirt,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ComputedStats, EquipSlot, GameState } from '../types/game';
import {
  FAMILIARS,
  RARITY_CONFIG,
  RANK_TIERS,
  canAffordGearUpgrade,
  getExpForNextLevel,
  getEffectiveHeroClassLabel,
  getMaxHeroLevel,
  getMaxRankIndex,
  getMaxSlotLevel,
  getSlotUpgradeCost,
} from '../data/gameData';
import { formatCompact } from '../utils/format';
import { FamiliarSprite, GearIcon, HeroSprite } from './GameArt';
import { PowerBadge } from './PowerBadge';
import { ResourceSprite } from './ResourceArt';

interface CharacterStageProps {
  state: GameState;
  stats: ComputedStats;
  onSelectSlot: (slot: EquipSlot) => void;
  onOpenSkill: () => void;
  onOpenClass: () => void;
  onOpenFamiliar: () => void;
  onOpenRelics?: () => void;
  onOpenOutfit: () => void;
  onOpenStatsDetail: () => void;
  onOpenPowerBreakdown?: () => void;
  onOpenProfile: () => void;
  onOpenRank: () => void;
  onAutoEquip: () => void;
  onQuickUpgradeGear?: () => void;
  onToggleSound: () => void;
  onToggleMusic?: () => void;
  onOpenChronicle?: () => void;
  canUpgradeAnySkill: boolean;
  canUpgradeFamiliar: boolean;
}

const SLOT_ORDER: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];

const SLOT_SHORT_LABELS: Record<EquipSlot, string> = {
  weapon: 'WPN',
  offhand: 'OFF',
  helm: 'HLM',
  armor: 'ARM',
  boots: 'BTS',
};

export const CharacterStage: React.FC<CharacterStageProps> = ({
  state,
  stats,
  onSelectSlot,
  onOpenSkill,
  onOpenClass,
  onOpenFamiliar,
  onOpenRelics,
  onOpenOutfit,
  onOpenStatsDetail,
  onOpenPowerBreakdown,
  onOpenProfile,
  onOpenRank,
  onAutoEquip,
  onQuickUpgradeGear,
  onToggleSound,
  onToggleMusic,
  onOpenChronicle,
  canUpgradeAnySkill,
  canUpgradeFamiliar,
}) => {
  const maxRankIdx = getMaxRankIndex(state);
  const maxSlotLv = getMaxSlotLevel(state);
  const maxHeroLv = getMaxHeroLevel(state);
  const rank = RANK_TIERS[Math.min(state.rankIndex, maxRankIdx)];
  const expNeeded = getExpForNextLevel(state.level);
  const isAtRankCap = state.level >= rank.cap;
  const isMaxRank = state.rankIndex >= maxRankIdx;
  const bankedOverflow = state.overflowExp ?? 0;
  const hasOverflow = (isAtRankCap && state.exp > 0) || (isMaxRank && bankedOverflow > 0);
  const displayOverflow = isMaxRank ? bankedOverflow : state.exp;
  const expPct = hasOverflow ? 100 : Math.min(100, Math.round((state.exp / expNeeded) * 100));
  const activeFamiliar =
    state.familiarUnlocked && state.activeFamiliarId
      ? FAMILIARS.find((f) => f.id === state.activeFamiliarId) ?? null
      : null;
  const canPromote = isAtRankCap && !isMaxRank;
  const classLabel = getEffectiveHeroClassLabel(state.heroClass, state.ascendedClass);

  const renderSlotButton = (slot: EquipSlot) => {
    const item = state.equipped[slot];
    const slotLv = Math.min(maxSlotLv, state.slotLevels?.[slot] ?? 1);
    const isSlotMax = slotLv >= maxSlotLv;
    const upgradeCost = getSlotUpgradeCost(slotLv);
    const canEnhance = !isSlotMax && canAffordGearUpgrade(upgradeCost, state.materials, state.gold);

    if (!item) {
      const hasBagSpare = state.inventory.some(
        (g) => g.slot === slot && (g.classVariant === 'neutral' || g.classVariant === state.heroClass)
      );
      return (
        <button
          key={slot}
          type="button"
          onClick={() => onSelectSlot(slot)}
          aria-label={`${slot}: Empty +${slotLv}`}
          className={`pixel-btn group relative h-[48px] w-full rounded-xl border-2 border-dashed ${
            hasBagSpare ? 'border-[#B9D86A]/80 bg-[#1B241E]/85' : 'border-slate-600/75 bg-[#121620]/85'
          } flex flex-col items-center justify-center hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400`}
        >
          <Plus className={`w-3.5 h-3.5 ${hasBagSpare ? 'text-[#B9D86A]' : 'text-slate-500'}`} />
          <span className="text-[8px] font-bold font-mono-num text-slate-400">
            {SLOT_SHORT_LABELS[slot]}
          </span>
          <span className="absolute -bottom-1 -right-1 px-1 py-0 rounded bg-[#0B0E14] text-amber-200 text-[8px] font-bold font-mono-num leading-tight border border-slate-600">
            {isSlotMax ? 'MAX' : `+${slotLv}`}
          </span>
          {canEnhance && (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-sky-500 border border-[#0B0E14] flex items-center justify-center"
            >
              <ArrowUp className="w-2 h-2 text-white stroke-[3]" />
            </span>
          )}
        </button>
      );
    }

    const rarityRing = RARITY_CONFIG[item.rarity].ring;

    return (
      <button
        key={slot}
        type="button"
        onClick={() => onSelectSlot(slot)}
        aria-label={`${slot}: ${item.name} (${RARITY_CONFIG[item.rarity].label}) Lv.${item.gearLevel ?? '?'} +${slotLv}`}
        className={`pixel-btn group relative h-[48px] w-full rounded-xl border-2 bg-[#121620] flex flex-col items-center justify-center hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${rarityRing}`}
      >
        <GearIcon slot={slot} variant={item.styleVariant} tier={item.tier ?? 0} name={item.name} size={28} />
        <span className="text-[7px] font-bold font-mono-num text-slate-400 leading-none mt-0.5">
          {SLOT_SHORT_LABELS[slot]}
        </span>
        {typeof item.gearLevel === 'number' && (
          <span className="absolute -top-1 -left-1 px-1 py-0 rounded bg-[#0B0E14] text-cyan-200 text-[8px] font-bold font-mono-num leading-tight border border-cyan-500/40">
            {item.gearLevel}
          </span>
        )}
        <span className="absolute -bottom-1 -right-1 px-1 py-0 rounded bg-[#0B0E14] text-amber-200 text-[8px] font-bold font-mono-num leading-tight border border-slate-600">
          {isSlotMax ? 'MAX' : `+${slotLv}`}
        </span>
        {canEnhance && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-sky-500 border border-[#0B0E14] flex items-center justify-center"
          >
            <ArrowUp className="w-2 h-2 text-white stroke-[3]" />
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="relative h-full min-h-0 flex flex-col bg-[#1B202C] rounded-xl lg:rounded-2xl overflow-hidden border-2 border-[#0B0E14] pixel-panel">
      {/* 1. Compact Twilight Pixel Meadow Stage (Hero + Familiar ONLY — ZERO overlapping slots) */}
      <div className="relative flex-1 min-h-[120px] flex flex-col justify-between pt-2 pb-2 px-3 bg-gradient-to-b from-[#171E36] via-[#222E4D] to-[#1B202C] overflow-hidden">
        <svg
          viewBox="0 0 128 72"
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          className="pixelated absolute inset-0 w-full h-full pointer-events-none select-none opacity-95"
        >
          <rect x="14" y="8" width="1" height="1" fill="#E2E8F0" />
          <rect x="34" y="5" width="1" height="1" fill="#FDE68A" />
          <rect x="64" y="9" width="1" height="1" fill="#93C5FD" />
          <rect x="88" y="6" width="1" height="1" fill="#E2E8F0" />
          <rect x="114" y="11" width="1" height="1" fill="#FDE68A" />
          <rect x="48" y="15" width="1" height="1" fill="#CBD5E1" />
          <rect x="96" y="18" width="1" height="1" fill="#93C5FD" />
          <rect x="103" y="8" width="5" height="5" fill="#FEF08A" />
          <rect x="105" y="9" width="4" height="3" fill="#171E36" />

          {/* Stepped Pixel Mountain Horizon */}
          <rect x="0" y="38" width="10" height="8" fill="#1D263E" />
          <rect x="10" y="32" width="6" height="14" fill="#1D263E" />
          <rect x="16" y="27" width="8" height="19" fill="#1D263E" />
          <rect x="24" y="33" width="8" height="13" fill="#1D263E" />
          <rect x="32" y="38" width="16" height="8" fill="#1D263E" />
          <rect x="48" y="33" width="8" height="13" fill="#1D263E" />
          <rect x="56" y="29" width="8" height="17" fill="#1D263E" />
          <rect x="64" y="34" width="10" height="12" fill="#1D263E" />
          <rect x="74" y="39" width="16" height="7" fill="#1D263E" />
          <rect x="90" y="33" width="8" height="13" fill="#1D263E" />
          <rect x="98" y="26" width="10" height="20" fill="#1D263E" />
          <rect x="108" y="31" width="10" height="15" fill="#1D263E" />
          <rect x="118" y="36" width="10" height="10" fill="#1D263E" />
          <rect x="0" y="45" width="128" height="27" fill="#233E38" />
          <rect x="8" y="43" width="42" height="4" fill="#294A41" />
          <rect x="74" y="44" width="48" height="4" fill="#294A41" />
          <rect x="0" y="50" width="128" height="10" fill="#2C5245" />
          <rect x="22" y="52" width="3" height="1" fill="#4ADE80" opacity="0.45" />
          <rect x="58" y="55" width="4" height="1" fill="#4ADE80" opacity="0.4" />
          <rect x="95" y="51" width="3" height="1" fill="#4ADE80" opacity="0.45" />
          <rect x="0" y="60" width="128" height="4" fill="#212E36" />
          <rect x="0" y="64" width="128" height="8" fill="#1B202C" />
        </svg>

        {/* Top HUD Bar */}
        <div className="relative z-10 flex items-start justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onOpenProfile}
              className="relative w-11 h-11 rounded-xl bg-[#272F42] border-2 border-[#0B0E14] shadow-sm shrink-0 overflow-visible hover:brightness-110 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              title="Hero Profile"
            >
              <div className="w-full h-full rounded-lg overflow-hidden flex items-center justify-center pt-1">
                <HeroSprite
                  heroClass={state.heroClass}
                  ascendedClass={state.ascendedClass}
                  outfitId={state.outfitId}
                  equipped={state.equipped}
                  size={44}
                />
              </div>
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0 rounded bg-[#0B0E14] text-amber-200 text-[8px] font-bold font-mono-num whitespace-nowrap border border-slate-600">
                Lv.{state.level}
              </span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="text-left text-xs font-bold font-pixel text-white leading-tight truncate max-w-[115px] hover:text-amber-300"
                >
                  {state.heroName}
                </button>
                <span className="px-1.5 py-0 rounded bg-[#0B0E14]/85 border border-sky-400/50 text-[8px] font-pixel font-bold text-sky-200 uppercase whitespace-nowrap">
                  {classLabel}
                </span>
              </div>
              <div className="w-24 h-1.5 mt-1 rounded-xs bg-[#0B0E14] p-[1px] overflow-hidden border border-slate-700">
                <div
                  className={`h-full transition-all duration-300 ${
                    hasOverflow ? 'bg-violet-400' : 'bg-[#B9D86A]'
                  }`}
                  style={{ width: `${expPct}%` }}
                />
              </div>
              <div className="mt-1 flex items-center gap-2 text-[10px] font-bold font-mono-num">
                <PowerBadge
                  power={stats.combatPower}
                  label="Hero Power"
                  iconSize={12}
                  onClick={onOpenPowerBreakdown ?? onOpenStatsDetail}
                />
                <span
                  className="inline-flex items-center gap-0.5 text-sky-300"
                  title="Energy: 1⚡ to reclear cleared story stages · 30⚡ Realm Sweeps · 20⚡ instant-gather"
                >
                  <ResourceSprite kind="energy" size={12} />
                  <span>{state.energy}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onOpenChronicle && (
              <button
                type="button"
                onClick={onOpenChronicle}
                aria-label="Open War Chronicle"
                title="War Chronicle"
                className="w-7 h-7 rounded-lg bg-[#0B0E14]/80 border border-slate-700 flex items-center justify-center text-amber-300 hover:border-amber-400 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
            )}
            {onToggleMusic && (
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={state.musicEnabled !== false ? 'Mute music' : 'Enable music'}
                title={state.musicEnabled !== false ? 'Music On' : 'Music Off'}
                className="w-7 h-7 rounded-lg bg-[#0B0E14]/80 border border-slate-700 flex items-center justify-center text-slate-200 hover:border-slate-500 transition-colors"
              >
                <Music className={`w-3.5 h-3.5 ${state.musicEnabled !== false ? 'text-sky-300' : 'text-slate-500 opacity-50'}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={state.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="w-7 h-7 rounded-lg bg-[#0B0E14]/80 border border-slate-700 flex items-center justify-center text-slate-200 hover:border-slate-500 transition-colors"
            >
              {state.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
            </button>
            <button
              type="button"
              onClick={onOpenOutfit}
              aria-label="Customize Outfit"
              className="w-7 h-7 rounded-lg bg-[#0B0E14]/80 border border-slate-700 flex items-center justify-center text-slate-200 hover:border-slate-500 transition-colors"
              title="Outfits & Appearance"
            >
              <Shirt className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Center Hero + Familiar standing cleanly in the meadow */}
        <div className="relative z-10 flex-1 min-h-0 flex items-end justify-center gap-3 pt-1">
          {activeFamiliar && (
            <button
              type="button"
              onClick={onOpenFamiliar}
              title={`Inspect ${activeFamiliar.name}`}
              className="relative z-10 cursor-pointer shrink-0 hover:scale-105 transition-transform focus-visible:outline-none"
            >
              <FamiliarSprite
                familiarId={activeFamiliar.id}
                size={48}
                bubbleText={activeFamiliar.bubbleText}
              />
            </button>
          )}
          <div className="relative z-10 shrink-0">
            <HeroSprite
              heroClass={state.heroClass}
              ascendedClass={state.ascendedClass}
              outfitId={state.outfitId}
              equipped={state.equipped}
              size={104}
            />
          </div>
        </div>
      </div>

      {/* 2. Unified Non-Overlapping Control Deck */}
      <div className="shrink-0 bg-[#1B202C] px-3 pt-2 pb-2 space-y-2 border-t border-slate-800">
        {/* All 5 Gear Slots in one clean row + Quick Gear / Auto-Equip */}
        <div className="flex items-center gap-1.5">
          <div className="grid grid-cols-5 gap-1.5 flex-1 min-w-0">
            {SLOT_ORDER.map((slot) => renderSlotButton(slot))}
          </div>
          <div className="flex flex-col gap-1 shrink-0">
            {onQuickUpgradeGear && (
              <button
                type="button"
                onClick={onQuickUpgradeGear}
                title="Upgrade lowest-level gear slots equally"
                className="pixel-btn px-2 py-1 rounded-lg bg-sky-500 border border-[#0B0E14] text-white text-[9px] font-extrabold whitespace-nowrap inline-flex items-center justify-center gap-0.5"
              >
                <ArrowUp className="w-2.5 h-2.5 stroke-[3]" />
                <span>Quick</span>
              </button>
            )}
            <button
              type="button"
              onClick={onAutoEquip}
              className="pixel-btn px-2 py-1 rounded-lg bg-[#B9D86A] border border-[#0B0E14] text-[#0B0E14] text-[9px] font-extrabold whitespace-nowrap"
            >
              Equip
            </button>
          </div>
        </div>

        {/* Action Row: Skill · Class · Familiar · Relics */}
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={onOpenSkill}
            className="pixel-btn relative h-9 rounded-lg bg-[#27322A] border-2 border-[#B9D86A] flex items-center justify-center gap-1.5 hover:brightness-110 focus-visible:outline-none"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
              <rect x="4" y="3" width="8" height="2" fill="#B9D86A" />
              <rect x="3" y="5" width="2" height="6" fill="#B9D86A" />
              <rect x="11" y="5" width="2" height="6" fill="#B9D86A" />
              <rect x="4" y="11" width="8" height="2" fill="#B9D86A" />
              <rect x="7" y="7" width="2" height="2" fill="#FDE047" />
            </svg>
            <span className="text-[9px] font-bold font-pixel text-slate-100">Skill</span>
            {canUpgradeAnySkill && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-sky-500 border border-[#0B0E14] flex items-center justify-center">
                <ArrowUp className="w-2 h-2 text-white stroke-[3]" />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenClass}
            className="pixel-btn relative h-9 rounded-lg bg-[#2E2D22] border-2 border-[#FBBF24] flex items-center justify-center gap-1.5 hover:brightness-110 focus-visible:outline-none"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
              <rect x="2" y="4" width="5" height="8" fill="#FDE047" />
              <rect x="9" y="4" width="5" height="8" fill="#FBBF24" />
              <rect x="7" y="5" width="2" height="7" fill="#B45309" />
            </svg>
            <span className="text-[9px] font-bold font-pixel text-slate-100">Class</span>
          </button>

          <button
            type="button"
            onClick={onOpenFamiliar}
            className={`pixel-btn relative h-9 rounded-lg flex items-center justify-center gap-1.5 border-2 hover:brightness-110 focus-visible:outline-none ${
              state.familiarUnlocked
                ? 'bg-[#27322A] border-[#4ADE80]'
                : 'bg-[#1C212E] border-slate-600 opacity-75'
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
              <rect x="3" y="3" width="3" height="3" fill={state.familiarUnlocked ? '#4ADE80' : '#64748B'} />
              <rect x="10" y="3" width="3" height="3" fill={state.familiarUnlocked ? '#4ADE80' : '#64748B'} />
              <rect x="3" y="5" width="10" height="8" fill={state.familiarUnlocked ? '#86EFAC' : '#475569'} />
              <rect x="5" y="8" width="2" height="2" fill="#0B0E14" />
              <rect x="9" y="8" width="2" height="2" fill="#0B0E14" />
              <rect x="7" y="11" width="2" height="1" fill="#0B0E14" />
            </svg>
            <span className="text-[9px] font-bold font-pixel text-slate-100 truncate">
              {state.familiarUnlocked ? 'Pet' : 'Lock'}
            </span>
            {!state.familiarUnlocked ? (
              <Lock className="w-2.5 h-2.5 text-slate-300 shrink-0" />
            ) : (
              canUpgradeFamiliar && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded bg-sky-500 border border-[#0B0E14] flex items-center justify-center">
                  <ArrowUp className="w-2 h-2 text-white stroke-[3]" />
                </span>
              )
            )}
          </button>

          {onOpenRelics && (
            <button
              type="button"
              onClick={onOpenRelics}
              className="pixel-btn relative h-9 rounded-lg bg-[#2B1F2E] border-2 border-[#F43F5E]/80 flex items-center justify-center gap-1.5 hover:brightness-110 focus-visible:outline-none"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
                <rect x={6} y={2} width={4} height={2} fill="#FDE047" />
                <rect x={4} y={4} width={8} height={8} fill="#F43F5E" />
                <rect x={5} y={5} width={6} height={6} fill="#FB7185" />
                <rect x={6} y={6} width={4} height={4} fill="#FEF08A" />
                <rect x={5} y={12} width={6} height={2} fill="#D97706" />
              </svg>
              <span className="text-[9px] font-bold font-pixel text-slate-100">Relics</span>
              {Object.keys(state.relics ?? {}).length > 0 && (
                <span className="absolute -top-1 -right-1 px-1 py-0 rounded bg-[#0B0E14] border border-amber-400/70 text-[8px] font-mono-num font-extrabold text-amber-300 leading-tight">
                  {Object.keys(state.relics ?? {}).length}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Level & Rank Row */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1">
                <span className="text-[10px] font-semibold text-slate-400 font-pixel">LV</span>
                <span className="text-lg font-extrabold text-white font-mono-num leading-none">
                  {state.level}
                </span>
                <span className="text-[11px] font-bold text-slate-400 font-mono-num">/{rank.cap}</span>
              </div>
              <span
                className={`text-[10px] font-semibold font-mono-num ${
                  hasOverflow ? 'text-violet-300' : 'text-slate-400'
                }`}
              >
                {hasOverflow
                  ? isMaxRank
                    ? `${formatCompact(displayOverflow)} Banked`
                    : `+${formatCompact(displayOverflow)} Overflow`
                  : `${formatCompact(state.exp)}/${formatCompact(expNeeded)}`}
              </span>
            </div>
            <div className="mt-1 h-2 w-full rounded-sm bg-[#0E121A] border border-slate-700 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  hasOverflow
                    ? 'bg-gradient-to-r from-violet-400 to-fuchsia-300'
                    : 'bg-gradient-to-r from-amber-400 to-yellow-300'
                }`}
                style={{ width: `${expPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenRank}
            className={`pixel-btn shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-xl border-2 transition-colors ${
              canPromote
                ? 'bg-violet-600 text-white border-violet-300'
                : 'bg-[#252B3B] text-white border-[#0B0E14] hover:border-slate-500'
            }`}
            title={
              canPromote
                ? 'Rank Promotion Ready'
                : isMaxRank
                ? `Max Rank (Lv.${maxHeroLv})`
                : 'View Rank Promotion'
            }
          >
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center text-white font-bold text-[10px] border border-black/30"
              style={{ backgroundColor: rank.badgeColor }}
            >
              ⚔
            </div>
            <div className="text-left leading-tight">
              <div className="text-[10px] font-bold font-pixel whitespace-nowrap">
                {canPromote ? 'Promote!' : isMaxRank ? `${rank.name} MAX` : rank.name}
              </div>
              <div className={`text-[9px] font-mono-num ${canPromote ? 'text-violet-100' : 'text-slate-400'}`}>
                ×{rank.bonusMult.toFixed(2)}
              </div>
            </div>
          </button>
        </div>

        {/* Compact Stats Card */}
        <button
          type="button"
          onClick={onOpenStatsDetail}
          className="w-full text-left rounded-xl bg-[#232938] border-2 border-[#0B0E14] overflow-hidden hover:border-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <div className="flex items-center justify-between px-2.5 py-1 bg-[#191E29] border-b border-slate-700/80">
            <div className="flex items-center gap-1 text-[10px] font-bold font-pixel text-slate-200">
              <Search className="w-3 h-3 text-sky-400" />
              <span>Stats</span>
            </div>
            <span className="text-[10px] font-semibold text-amber-300 font-mono-num">
              Crit {stats.critRate}% · {stats.critDmg}% DMG
            </span>
          </div>
          <div className="grid grid-cols-4 divide-x divide-slate-700/80 py-1.5 text-center">
            <div>
              <div className="text-[9px] font-bold text-slate-400 font-pixel">ATK</div>
              <div className="text-sm font-extrabold text-white font-mono-num">
                {formatCompact(stats.atk)}
              </div>
            </div>
            <div>
              <div className="text-[9px] font-bold text-slate-400 font-pixel">DEF</div>
              <div className="text-sm font-extrabold text-white font-mono-num">
                {formatCompact(stats.def)}
              </div>
            </div>
            <div>
              <div className="text-[9px] font-bold text-slate-400 font-pixel">HP</div>
              <div className="text-sm font-extrabold text-white font-mono-num">
                {formatCompact(stats.maxHp)}
              </div>
            </div>
            <div>
              <div className="text-[9px] font-bold text-slate-400 font-pixel">SPD</div>
              <div className="text-sm font-extrabold text-white font-mono-num">
                {formatCompact(stats.spd)}
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
