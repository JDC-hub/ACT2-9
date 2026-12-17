import React from 'react';
import { Award, CheckCircle2, Coins, Gem, Lock, Shield, Sparkles } from 'lucide-react';
import type { Act2AscensionId, EquipSlot, GameState, GearItem, MaterialBag } from '../types/game';
import {
  ACT2_CHAPTER_GATES,
  ALL_CONTINENT_REPS,
  ASCENSION_COMBAT_PERKS,
  HARBOUR_TRADE_OFFERS,
  REP_MILESTONES,
  getContinentRepPoints,
  getRepDiscountPct,
  isAct2ChapterUnlocked,
  isGemsSystemUnlocked,
  type HarbourTradeOffer,
} from '../data/actProgressionData';
import { MythicSetsAndGemsPanel } from './Phase2LoadoutAndGems';

// ============================================================
// Separate Tab 1: Continent Reputation View (All 6 Continents)
// ============================================================
export const ReputationView: React.FC<{
  state: GameState;
  onClaimRepMilestone: (continentId: string, points: number) => void;
}> = ({ state, onClaimRepMilestone }) => (
  <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto p-3 rounded-2xl bg-[#161B26] border-2 border-[#0B0E14] text-white">
    <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2">
      <Award className="w-5 h-5 text-amber-300" />
      <div>
        <h2 className="text-sm font-pixel font-bold text-amber-200 uppercase">
          Continent Reputation
        </h2>
        <p className="text-[11px] text-slate-400">
          Earn reputation by liberating towns, clearing ambushes, and repelling raids.
        </p>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {ALL_CONTINENT_REPS.map((c) => {
        const pts = getContinentRepPoints(state, c.id);
        const pct = Math.min(100, Math.round((pts / 1000) * 100));
        const claimed = state.continentRepClaimed?.[c.id] ?? [];
        return (
          <div
            key={c.id}
            className={`p-3 rounded-xl border-2 space-y-2 ${
              c.released
                ? 'bg-[#1D2332] border-slate-700'
                : 'bg-[#121620] border-slate-800 opacity-65'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-pixel font-bold flex items-center gap-1.5" style={{ color: c.color }}>
                {!c.released && <Lock className="w-3.5 h-3.5" />}
                {c.name} · {c.actLabel}
              </span>
              <span className="text-xs font-mono-num text-slate-200">{pts} / 1000</span>
            </div>

            <div className="h-2.5 rounded-sm bg-[#0B0E14] border border-slate-700 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: c.color }}
              />
            </div>

            <div className="text-[10px] text-slate-300">{c.perkSummary}</div>

            {c.released && (
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {REP_MILESTONES.map((m) => {
                  const isClaimed = claimed.includes(m.points);
                  const ready = !isClaimed && pts >= m.points;
                  return (
                    <button
                      key={m.points}
                      type="button"
                      disabled={!ready}
                      onClick={() => onClaimRepMilestone(c.id, m.points)}
                      title={`${m.label} (${m.points} Rep): ${m.bonusLabel}`}
                      className={`py-1.5 px-1.5 rounded-lg text-[10px] font-bold border transition ${
                        isClaimed
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : ready
                          ? 'bg-amber-500/25 border-amber-400 text-amber-200 hover:bg-amber-500/35 animate-pulse'
                          : 'bg-[#0F131B] border-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <div>{isClaimed ? '✓ ' : ''}{m.label}</div>
                      <div className="text-[8px] font-mono-num opacity-80">{m.points}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

// ============================================================
// Separate Tab 2: Harbour Trade, Gems & Act II Ascension View
// ============================================================
export const HarbourView: React.FC<{
  state: GameState;
  equipped: Record<EquipSlot, GearItem | null>;
  materials: MaterialBag;
  onBuyHarbourOffer: (offer: HarbourTradeOffer) => void;
  onSocketGem: (slot: EquipSlot, gemId: string) => void;
  onSelectAscension: (id: Act2AscensionId) => void;
  onClaimAct1Readiness?: () => void;
}> = ({
  state,
  equipped,
  materials,
  onBuyHarbourOffer,
  onSocketGem,
  onSelectAscension,
  onClaimAct1Readiness,
}) => {
  const today = new Date().toISOString().slice(0, 10);
  const boughtToday = state.harbourTradesDay === today ? (state.harbourTradesBought ?? []) : [];
  const pelagosDiscount = getRepDiscountPct(state, 'water');
  const gemsUnlocked = isGemsSystemUnlocked(state);
  const canAscend = Boolean(state.terravoraUnlocked);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto p-3 rounded-2xl bg-[#161B26] border-2 border-[#0B0E14] text-white">
      {/* Valenport Harbour Trade */}
      <div className="space-y-2">
        <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-sky-300" />
            <div>
              <h2 className="text-sm font-pixel font-bold text-sky-200 uppercase">
                Valenport Harbour Trade
              </h2>
              <p className="text-[11px] text-slate-400">
                Daily rotating supply exchange to convert excess Gold for Act II prep.
              </p>
            </div>
          </div>
          {pelagosDiscount > 0 && (
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-bold text-emerald-300">
              -{pelagosDiscount}% Rep Discount
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {HARBOUR_TRADE_OFFERS.map((offer) => {
            const cost = Math.round(offer.goldCost * (1 - pelagosDiscount / 100));
            const sold = boughtToday.includes(offer.id);
            const afford = state.gold >= cost;
            return (
              <button
                key={offer.id}
                type="button"
                disabled={sold || !afford}
                onClick={() => onBuyHarbourOffer(offer)}
                className={`p-3 rounded-xl border-2 text-left transition ${
                  sold
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                    : afford
                    ? 'bg-[#1D2332] border-slate-600 hover:border-amber-400 text-white'
                    : 'bg-[#121620] border-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div className="text-xs font-bold" style={{ color: sold ? undefined : offer.color }}>
                  {offer.label}
                </div>
                <div className="text-[10px] font-mono-num text-amber-200 mt-1">
                  {sold ? 'Purchased Today' : `${cost.toLocaleString()} Gold`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Act I -> Act II Readiness */}
      <div className="p-3 rounded-xl bg-[#1D2332] border border-amber-500/40 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-pixel font-bold text-amber-300">
            Act I → Terravora Readiness
          </span>
          {state.terravoraUnlocked && onClaimAct1Readiness && !state.act1ReadinessClaimed && (
            <button
              type="button"
              onClick={onClaimAct1Readiness}
              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#121620] text-[10px] font-bold"
            >
              Claim Prep Cache
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 text-[11px] font-mono-num">
          <div className={state.level >= 30 ? 'text-emerald-300' : 'text-slate-400'}>
            {state.level >= 30 ? '✓' : '·'} Lv.{state.level}/30
          </div>
          <div className={state.terravoraUnlocked ? 'text-emerald-300' : 'text-slate-400'}>
            {state.terravoraUnlocked ? '✓' : '·'} Storm-Wall
          </div>
          <div className={state.ascendedClass ? 'text-emerald-300' : 'text-slate-400'}>
            {state.ascendedClass ? '✓' : '·'} Ascension
          </div>
        </div>
      </div>

      {/* Chapter-Gated Earth-Born Gems */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-pixel font-bold text-cyan-300 uppercase">
          <Gem className="w-4 h-4" />
          <span>Earth-Born Gems (Terravora Chapter 3)</span>
        </div>
        {!gemsUnlocked ? (
          <div className="p-3 rounded-xl bg-[#1D2332] border border-slate-700 text-xs text-slate-300">
            Earth-Born Gem Sockets unlock at <b>Slag Quarry (Terravora Ch.3 · Lv.42 / Stage 24)</b> so early Act II stays focused and uncluttered.
          </div>
        ) : (
          <MythicSetsAndGemsPanel
            equipped={equipped}
            materials={materials}
            onSocketGem={onSocketGem}
          />
        )}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {ACT2_CHAPTER_GATES.map((g) => {
            const unlocked = isAct2ChapterUnlocked(state, g.chapter);
            return (
              <div
                key={g.chapter}
                className={`p-2 rounded-lg border text-[10px] ${
                  unlocked
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-100'
                    : 'bg-[#121620] border-slate-800 text-slate-400'
                }`}
              >
                <div className="font-bold flex items-center gap-1">
                  {unlocked ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
                  ) : (
                    <Lock className="w-3 h-3 shrink-0" />
                  )}
                  <span className="truncate">{g.title}</span>
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">{g.features.join(' · ')}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Act II Ascended Classes */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-pixel font-bold text-purple-300 flex items-center gap-1.5 uppercase">
            <Sparkles className="w-4 h-4" /> Act II Ascended Classes
          </span>
          {!canAscend && (
            <span className="text-[10px] text-amber-300">Unlocks in Terravora Ch.1</span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(['knight', 'assassin', 'cleric', 'sorcerer'] as Act2AscensionId[]).map((id) => {
            const perk = ASCENSION_COMBAT_PERKS[id];
            const isSelected = state.ascendedClass === id;
            return (
              <button
                key={id}
                type="button"
                disabled={!canAscend}
                onClick={() => onSelectAscension(id)}
                className={`p-2.5 rounded-xl border-2 text-left transition ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-400 text-white'
                    : canAscend
                    ? 'bg-[#1D2332] border-slate-700 hover:border-amber-400 text-slate-200'
                    : 'bg-[#121620] border-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span style={{ color: perk.color }}>{perk.name}</span>
                  <span className="text-[8px] px-1 rounded bg-[#0B0E14] text-slate-300">
                    {isSelected ? 'ACTIVE' : perk.badge}
                  </span>
                </div>
                <div className="text-[10px] font-bold text-white mt-1 flex items-center gap-1">
                  <Shield className="w-3 h-3" style={{ color: perk.color }} />
                  {perk.perkTitle}
                </div>
                <div className="text-[9px] text-slate-400 leading-snug mt-0.5">{perk.perkDesc}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
