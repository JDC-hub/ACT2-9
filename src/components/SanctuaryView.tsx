import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Coins,
  Crown,
  Egg,
  Flame,
  Gift,
  Heart,
  Lock,
  Pickaxe,
  Repeat,
  Sparkles,
} from 'lucide-react';
import {
  FamiliarSkillNodeId,
  GameState,
  GearItem,
  HeroClassId,
  SkillElement,
} from '../types/game';
import {
  FAMILIARS,
  FAMILIAR_EGG_DEW_SINGLE,
  FAMILIAR_EGG_DEW_TEN,
  FAMILIAR_EGG_PITY_CAP,
  FORTUNE_CHEST_GOLD_SINGLE,
  FORTUNE_CHEST_GOLD_TEN,
  FORTUNE_CHEST_XP_PER_LEVEL,
  HERO_CLASSES,
  RARITY_CONFIG,
  SEAL_SHARD_COST,
  SKILLS,
  SKILL_MAX_STARS,
  getMaxSkillLevel,
  getNextSkillRarity,
  getSkillAscendShardCost,
  getSkillCooldownSec,
  getSkillScaling,
  getSkillStarShardCost,
  getSkillUpgradeEssenceCost,
  getSkillUpgradeGoldCost,
  getTodayDayKey,
  getWagonIncomeSummary,
  hasTerravoraUnlocked,
  isPrologueCleared,
} from '../data/gameData';
import { formatCompact } from '../utils/format';
import { FamiliarSprite, GearIcon } from './GameArt';
import { SkillEmblem } from './SkillEmblem';
import { OreLogo, ResourceKind, ResourceSprite } from './ResourceArt';
import { FamiliarTreePanel } from './FamiliarTreePanel';
import { PixelSanctuaryStage } from '../pixel/PixelSanctuaryStage';
import { RelicSprite } from './RelicLogo';
import { RelicPullSummary, RelicVaultPanel } from './RelicVaultPanel';

export interface PrayerRewardItem {
  skillId: string;
  name: string;
  element: SkillElement;
  shardsGained: number;
  essenceGained: number;
  unlockedNow: boolean;
  isFeatured: boolean;
}

export interface FamiliarEggResult {
  id: string;
  kind: 'familiar' | 'spiritDew' | 'soulFruit' | 'starShards' | 'gold';
  label: string;
  subLabel: string;
  familiarId?: string;
  amount?: number;
  newStar?: number;
  isNewFamiliar?: boolean;
  isGuaranteedPity?: boolean;
}

export interface FortuneChestResult {
  id: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'relic';
  title: string;
  subLabel: string;
  resourceKind?: ResourceKind;
  gearItem?: GearItem;
  relicId?: string;
  isJackpot?: boolean;
}

export type SanctuaryTab = 'prayer' | 'familiar' | 'relics' | 'camp';

interface SanctuaryViewProps {
  state: GameState;
  initialTab?: SanctuaryTab;
  onBackToSettlement?: () => void;
  onCollectIdle: (
    gold: number,
    exp: number,
    extras?: { ore?: number; essence?: number; shards?: number }
  ) => void;
  onRestCampfire: () => void;
  onPray: (count: 1 | 10) => PrayerRewardItem[] | null;
  onFreeDailyPrayer?: () => PrayerRewardItem[] | null;
  onSetPrayerFocus: (cls: HeroClassId) => void;
  onExchangeSeal: () => void;
  onUnlockSkillWithShards: (skillId: string) => void;
  onUpgradeSkill: (skillId: string) => void;
  onQuickUpgradeSkills?: (cls: HeroClassId) => void;
  onAutoEquipSkills?: () => void;
  onAscendSkill: (skillId: string) => void;
  onSmeltRefinedOre: () => void;
  onBuyOre: () => void;
  onSelectFamiliar?: (id: string) => void;
  onHatchFamiliar?: (id: string) => void;
  onTrainFamiliar?: (id: string) => void;
  onQuickTrainFamiliar?: (id: string) => void;
  onUpgradeFamiliarSkill?: (familiarId: string, nodeId: FamiliarSkillNodeId) => void;
  onPullFamiliarEgg?: (count: 1 | 10) => FamiliarEggResult[] | null;
  onPetFamiliar?: () => void;
  onOpenFortuneChest?: (count: 1 | 10) => FortuneChestResult[] | null;
  onPullRelics?: (
    vaultId: 'water' | 'earth',
    count: 1 | 10 | 50,
    options?: { freeDaily?: boolean }
  ) => RelicPullSummary | null;
  onCraftRelicWithDust?: (relicId: string) => void;
  onEquipRelicSlot?: (slotIndex: number, relicId: string | null) => void;
  onUpgradeRelicSlot?: (slotIndex: number) => void;
}

type PrayerSubTab = 'altar' | 'exchange';

export const SanctuaryView: React.FC<SanctuaryViewProps> = ({
  state,
  initialTab = 'prayer',
  onBackToSettlement,
  onCollectIdle,
  onRestCampfire,
  onPray,
  onFreeDailyPrayer,
  onSetPrayerFocus,
  onExchangeSeal,
  onUnlockSkillWithShards,
  onUpgradeSkill,
  onQuickUpgradeSkills,
  onAutoEquipSkills,
  onAscendSkill,
  onSmeltRefinedOre,
  onBuyOre,
  onSelectFamiliar,
  onHatchFamiliar,
  onTrainFamiliar,
  onQuickTrainFamiliar,
  onUpgradeFamiliarSkill,
  onPullFamiliarEgg,
  onPetFamiliar,
  onOpenFortuneChest,
  onPullRelics,
  onCraftRelicWithDust,
  onEquipRelicSlot,
  onUpgradeRelicSlot,
}) => {
  const [activeTab, setActiveTab] = useState<SanctuaryTab>(initialTab);
  const [prayerSubTab, setPrayerSubTab] = useState<PrayerSubTab>('altar');
  const [now, setNow] = useState(Date.now());
  const [prayerResults, setPrayerResults] = useState<PrayerRewardItem[] | null>(null);
  const [prayBurst, setPrayBurst] = useState(0);
  const [eggResults, setEggResults] = useState<FamiliarEggResult[] | null>(null);
  const [eggBurst, setEggBurst] = useState(0);
  const [chestResults, setChestResults] = useState<FortuneChestResult[] | null>(null);
  const [chestBurst, setChestBurst] = useState(0);
  const [autoRollChest, setAutoRollChest] = useState(false);

  const openChestRef = useRef(onOpenFortuneChest);
  openChestRef.current = onOpenFortuneChest;

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 2000);
    return () => clearInterval(id);
  }, []);

  const prologueCleared = isPrologueCleared(state);
  const todayKey = getTodayDayKey();
  const canFreeDailyPray = state.dailyFreePrayerDay !== todayKey;
  const canFreeDailyRelic = prologueCleared && state.dailyFreeRelicDay !== todayKey;
  const canPetToday = state.lastFamiliarPetDay !== todayKey;

  useEffect(() => {
    if (!autoRollChest || activeTab !== 'camp' || !prologueCleared) {
      if (autoRollChest && activeTab !== 'camp') setAutoRollChest(false);
      return;
    }
    const timer = window.setInterval(() => {
      const fn = openChestRef.current;
      if (!fn) {
        setAutoRollChest(false);
        return;
      }
      const res = fn(10);
      if (!res) {
        setAutoRollChest(false);
        return;
      }
      setChestResults(res);
      setChestBurst((c) => c + 1);
    }, 680);
    return () => window.clearInterval(timer);
  }, [autoRollChest, activeTab, prologueCleared]);

  const wagon = getWagonIncomeSummary(state, now);
  const goldPerMin = wagon.totalGoldPerMin;
  const expPerMin = wagon.totalExpPerMin;
  const idleGold = wagon.pendingGold;
  const idleExp = wagon.pendingExp;

  const focusClass = state.prayerFocusClass ?? state.heroClass;
  const focusLabel = HERO_CLASSES[focusClass].name;
  const pityRemaining = Math.max(1, 50 - state.prayerPity);

  const focusSkills = SKILLS.filter(
    (s) =>
      s.classType === focusClass &&
      s.origin === 'Light' &&
      (!s.ascensionId ||
        (hasTerravoraUnlocked(state) &&
          focusClass === state.heroClass &&
          s.ascensionId === state.ascendedClass))
  );

  const spiritDew = state.materials.spiritDew ?? 0;
  const eggPity = state.familiarHatchPity ?? 0;
  const fortuneKeys = state.fortuneKeys ?? 0;
  const chestPulls = state.fortuneChestPulls ?? 0;
  const chestLevel = state.fortuneChestLevel ?? 1;
  const chestXp = state.fortuneChestXp ?? 0;
  const xpForNextChestLv = chestLevel * FORTUNE_CHEST_XP_PER_LEVEL;
  const jackpotProgress = chestPulls % 25;
  const activeFamiliarObj = state.activeFamiliarId
    ? FAMILIARS.find((f) => f.id === state.activeFamiliarId) ?? FAMILIARS[0]
    : FAMILIARS[0];

  const handlePrayClick = (count: 1 | 10) => {
    const pulled = onPray(count);
    if (pulled) {
      setPrayerResults(pulled);
      setPrayBurst((c) => c + 1);
    }
  };

  const handleFreePrayClick = () => {
    if (!onFreeDailyPrayer) return;
    const pulled = onFreeDailyPrayer();
    if (pulled) {
      setPrayerResults(pulled);
      setPrayBurst((c) => c + 1);
    }
  };

  const handleEggPull = (count: 1 | 10) => {
    if (!onPullFamiliarEgg) return;
    const pulled = onPullFamiliarEgg(count);
    if (pulled) {
      setEggResults(pulled);
      setEggBurst((c) => c + 1);
    }
  };

  const handleChestPull = (count: 1 | 10) => {
    if (!onOpenFortuneChest) return;
    const pulled = onOpenFortuneChest(count);
    if (pulled) {
      setChestResults(pulled);
      setChestBurst((c) => c + 1);
    }
  };

  const canSingleChest = fortuneKeys >= 1 || state.gold >= FORTUNE_CHEST_GOLD_SINGLE;
  const canTenChest = fortuneKeys >= 10 || state.gold >= FORTUNE_CHEST_GOLD_TEN;

  return (
    <div className="h-full min-h-0 flex flex-col gap-2.5">
      {/* Compact Sanctuary Header (No duplicate currency strip) */}
      <div className="shrink-0 rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel text-white px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          {onBackToSettlement && (
            <button
              type="button"
              onClick={onBackToSettlement}
              className="px-2.5 py-1.5 rounded-lg bg-[#1A202D] border border-slate-700 hover:border-[#B9D86A] text-xs font-extrabold text-slate-200 hover:text-white transition"
            >
              ← Town
            </button>
          )}
          <div>
            <h2 className="text-sm sm:text-base font-extrabold font-pixel text-amber-200">
              Sanctuary
            </h2>
            <p className="text-[10px] text-slate-400">
              {prologueCleared
                ? 'Prayer Altar · Familiars · Relic Vault · Fortune Chest'
                : 'Valenport Chapel & Hearth (Unlock Act 1 for full Sanctuary)'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold font-mono-num">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1A202D] border border-slate-700 text-sky-300">
            <ResourceSprite kind="prayerSeals" size={14} />
            <span>{state.prayerSeals} Seals</span>
          </span>
          {prologueCleared && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1A202D] border border-amber-500/40 text-amber-300">
              <ResourceSprite kind="fortuneKeys" size={14} />
              <span>{fortuneKeys} Keys</span>
            </span>
          )}
        </div>
      </div>

      {/* Primary Sanctuary Tabs */}
      <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('prayer')}
          className={`pixel-btn py-2 px-2 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition relative ${
            activeTab === 'prayer'
              ? 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
              : 'bg-[#1B202C] border-[#0B0E14] text-slate-300 hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>Prayer</span>
          {canFreeDailyPray && (
            <span className="px-1 rounded bg-emerald-500 text-white text-[9px] font-extrabold">
              FREE
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('familiar')}
          className={`pixel-btn py-2 px-2 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
            activeTab === 'familiar'
              ? 'bg-emerald-400 border-[#0B0E14] text-[#0B0E14]'
              : 'bg-[#1B202C] border-[#0B0E14] text-slate-300 hover:text-white'
          }`}
        >
          {prologueCleared ? (
            <Egg className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Lock className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>Familiars</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('relics')}
          className={`pixel-btn py-2 px-2 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
            activeTab === 'relics'
              ? 'bg-rose-400 border-[#0B0E14] text-[#0B0E14]'
              : 'bg-[#1B202C] border-[#0B0E14] text-slate-300 hover:text-white'
          }`}
        >
          {prologueCleared ? (
            <Crown className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Lock className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>Relics</span>
          {canFreeDailyRelic && (
            <span className="px-1 rounded bg-emerald-500 text-white text-[9px] font-extrabold">
              FREE
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('camp')}
          className={`pixel-btn py-2 px-2 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
            activeTab === 'camp'
              ? 'bg-amber-400 border-[#0B0E14] text-[#0B0E14]'
              : 'bg-[#1B202C] border-[#0B0E14] text-slate-300 hover:text-white'
          }`}
        >
          <Gift className="w-3.5 h-3.5 shrink-0" />
          <span>Hearth &amp; Chest</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 flex flex-col gap-3">
        {/* TAB 1: PRAYER ALTAR */}
        {activeTab === 'prayer' && (
          <div className="flex flex-col gap-3">
            <div className="relative rounded-2xl border-2 border-[#0B0E14] pixel-panel overflow-hidden bg-gradient-to-b from-[#17233E] via-[#27385C] to-[#1A1F2E]">
              <div className="relative z-10 flex items-center justify-between px-3.5 pt-3 gap-2 flex-wrap">
                <div className="flex items-center gap-2 bg-[#0B0E14]/80 border border-slate-700 rounded-xl px-2.5 py-1.5">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-amber-300 text-xs font-extrabold">
                    ✦
                  </div>
                  <div className="leading-tight">
                    <div className="text-[10px] font-bold text-slate-300 font-mono-num">
                      {state.prayerPity}/50
                    </div>
                    <div className="text-[9px] text-amber-300">Pity Meter</div>
                  </div>
                </div>

                <div className="flex items-center p-0.5 rounded-xl bg-[#0B0E14]/85 border border-slate-700">
                  {(['swordsman', 'mage'] as HeroClassId[]).map((clsId) => {
                    const active = focusClass === clsId;
                    return (
                      <button
                        key={clsId}
                        type="button"
                        onClick={() => onSetPrayerFocus(clsId)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${
                          active
                            ? 'bg-[#B9D86A] text-[#0B0E14]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {HERO_CLASSES[clsId].name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative flex flex-col items-center justify-center pt-2 pb-3 px-4">
                <div className="w-full max-w-[420px] aspect-[280/128] rounded-xl overflow-hidden border-2 border-[#0B0E14] shadow-inner bg-[#0F172A]">
                  <PixelSanctuaryStage mode="prayer" burstSignal={prayBurst} />
                </div>

                <div className="text-center mt-1.5">
                  <div className="text-xs font-semibold text-amber-200">
                    {pityRemaining} away from guaranteed <span className="font-bold text-white">{focusLabel}</span> Skill
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full mt-2.5">
                  {onFreeDailyPrayer && (
                    <button
                      type="button"
                      disabled={!canFreeDailyPray}
                      onClick={handleFreePrayClick}
                      className={`pixel-btn col-span-2 sm:col-span-1 py-2.5 px-3 rounded-xl border-2 border-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                        canFreeDailyPray
                          ? 'bg-emerald-400 text-[#0B0E14] animate-pulse'
                          : 'bg-slate-800 text-slate-400 opacity-60'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{canFreeDailyPray ? 'Daily Free ×1' : 'Daily Claimed'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={state.prayerSeals < 1}
                    onClick={() => handlePrayClick(1)}
                    className="pixel-btn py-2.5 px-3 rounded-xl bg-slate-100 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <span>Pray ×1</span>
                    <span className="inline-flex items-center gap-1 font-mono-num px-1.5 py-0.5 rounded bg-[#0B0E14] text-sky-300 text-[10px]">
                      <ResourceSprite kind="prayerSeals" size={12} />
                      <span>1</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={state.prayerSeals < 10}
                    onClick={() => handlePrayClick(10)}
                    className="pixel-btn py-2.5 px-3 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <span>Pray ×10</span>
                    <span className="inline-flex items-center gap-1 font-mono-num px-1.5 py-0.5 rounded bg-[#0B0E14] text-[#B9D86A] text-[10px]">
                      <ResourceSprite kind="prayerSeals" size={12} />
                      <span>10</span>
                    </span>
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between w-full px-3 py-2 rounded-xl bg-[#0B0E14]/70 border border-slate-700/80 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <ResourceSprite kind="starShards" size={14} />
                    <span>Forge Prayer Seal</span>
                  </span>
                  <button
                    type="button"
                    disabled={state.starShards < SEAL_SHARD_COST}
                    onClick={onExchangeSeal}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-500 text-white font-extrabold font-mono-num disabled:opacity-40"
                  >
                    <span>{SEAL_SHARD_COST.toLocaleString()}</span>
                    <ResourceSprite kind="starShards" size={12} />
                    <span>→ 1</span>
                    <ResourceSprite kind="prayerSeals" size={12} />
                  </button>
                </div>
              </div>
            </div>

            {prayerResults && (
              <div className="rounded-2xl bg-[#131722] border-2 border-amber-400/70 p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold font-pixel text-amber-300">
                    Blessing Received ({prayerResults.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setPrayerResults(null)}
                    className="text-xs font-bold text-slate-400 hover:text-white"
                  >
                    Close
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {prayerResults.map((res, idx) => {
                    const sk = SKILLS.find((s) => s.id === res.skillId);
                    return (
                      <div
                        key={`${res.skillId}_${idx}`}
                        className={`flex items-center justify-between gap-2 p-2 rounded-xl border ${
                          res.unlockedNow || res.isFeatured
                            ? 'bg-amber-950/40 border-amber-400/70'
                            : 'bg-[#1B202C] border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {sk && (
                            <SkillEmblem
                              skill={sk}
                              size={36}
                              unlocked
                              rarity={state.skillRarities?.[sk.id] ?? 'common'}
                              stars={state.skillStars?.[sk.id] ?? 0}
                            />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{res.name}</div>
                            <div className="text-[10px] font-mono-num text-slate-300">
                              {res.element}
                              {res.unlockedNow ? ' · New Unlock!' : ' · Duplicate'}
                            </div>
                          </div>
                        </div>
                        <div className="text-right font-mono-num shrink-0 leading-tight flex flex-col items-end gap-0.5">
                          {res.shardsGained > 0 && (
                            <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-300">
                              <ResourceSprite kind="starShards" size={12} />
                              <span>+{res.shardsGained}</span>
                            </div>
                          )}
                          {res.unlockedNow && (
                            <div className="text-[10px] font-bold text-emerald-300">
                              Common 0★
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Skills Upgrade & Ascension */}
            <div className="rounded-2xl bg-[#1B202C] border-2 border-[#0B0E14] pixel-panel p-3.5">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPrayerSubTab('altar')}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                      prayerSubTab === 'altar'
                        ? 'bg-sky-500 text-white'
                        : 'bg-[#131722] text-slate-400 hover:text-white'
                    }`}
                  >
                    Altar Odds
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrayerSubTab('exchange')}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                      prayerSubTab === 'exchange'
                        ? 'bg-[#B9D86A] text-[#0B0E14]'
                        : 'bg-[#131722] text-slate-400 hover:text-white'
                    }`}
                  >
                    Skills &amp; Ascend
                  </button>
                </div>
              </div>

              {prayerSubTab === 'altar' ? (
                (() => {
                  const lockedCount = focusSkills.filter((s) => !state.unlockedSkills.includes(s.id)).length;
                  const poolSize = focusSkills.length;
                  const effectiveNewPct =
                    lockedCount === 0
                      ? 0
                      : Math.min(100, Math.round((0.22 + 0.78 * (lockedCount / Math.max(1, poolSize))) * 100));
                  const pityRemaining = Math.max(0, 50 - (state.prayerPity ?? 0));
                  return (
                    <div className="space-y-2.5 bg-[#131722] rounded-xl p-3 border border-slate-800 text-xs">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-extrabold text-white">
                          {focusLabel} Light Altar Odds
                        </span>
                        <span className="font-mono-num text-[11px] font-bold text-amber-300">
                          Pity: {state.prayerPity ?? 0}/50 ({pityRemaining} to guarantee)
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono-num">
                        <div className="rounded-lg bg-[#0B0E14] border border-emerald-500/35 p-2">
                          <div className="text-[9px] text-slate-400 font-bold uppercase">New Skill</div>
                          <div className="text-sm font-extrabold text-emerald-300">
                            {lockedCount > 0 ? `${effectiveNewPct}%` : 'All Owned'}
                          </div>
                          <div className="text-[9px] text-slate-500">22% boost + pool</div>
                        </div>
                        <div className="rounded-lg bg-[#0B0E14] border border-sky-500/35 p-2">
                          <div className="text-[9px] text-slate-400 font-bold uppercase">1× Shard</div>
                          <div className="text-sm font-extrabold text-sky-300">85%</div>
                          <div className="text-[9px] text-slate-500">Duplicate pull</div>
                        </div>
                        <div className="rounded-lg bg-[#0B0E14] border border-amber-500/35 p-2">
                          <div className="text-[9px] text-slate-400 font-bold uppercase">2× Shards</div>
                          <div className="text-sm font-extrabold text-amber-300">15%</div>
                          <div className="text-[9px] text-slate-500">Lucky duplicate</div>
                        </div>
                        <div className="rounded-lg bg-[#0B0E14] border border-slate-600/60 p-2">
                          <div className="text-[9px] text-slate-400 font-bold uppercase">Pity (50)</div>
                          <div className="text-sm font-extrabold text-white">100%</div>
                          <div className="text-[9px] text-slate-500">
                            {lockedCount > 0 ? 'Unlocks skill' : '3× Shards'}
                          </div>
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-400 leading-relaxed">
                        Pool: <span className="text-white font-bold">{poolSize}</span> {focusLabel} Light skills (
                        <span className="text-emerald-300 font-bold">{poolSize - lockedCount} unlocked</span>,{' '}
                        <span className="text-amber-300 font-bold">{lockedCount} locked</span>). All new skills start
                        Common 0★ Lv.1 and duplicates convert into Skill Shards for Star Awakening.
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {(onQuickUpgradeSkills || onAutoEquipSkills) && (
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#131722] border border-emerald-500/40 flex-wrap">
                      <span className="text-[11px] font-semibold text-slate-300">
                        Levels lowest {focusLabel} skills equally first
                      </span>
                      <div className="flex items-center gap-1.5">
                        {onAutoEquipSkills && focusClass === state.heroClass && (
                          <button
                            type="button"
                            onClick={onAutoEquipSkills}
                            className="pixel-btn px-2.5 py-1.5 rounded-lg bg-[#B9D86A] border border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Equip Best</span>
                          </button>
                        )}
                        {onQuickUpgradeSkills && (
                          <button
                            type="button"
                            onClick={() => onQuickUpgradeSkills(focusClass)}
                            className="pixel-btn px-2.5 py-1.5 rounded-lg bg-emerald-400 border border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0"
                          >
                            <ArrowUp className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Quick Upgrade</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                  {focusSkills.map((sk) => {
                    const unlocked = state.unlockedSkills.includes(sk.id);
                    const shards = state.skillShards[sk.id] ?? 0;
                    const unlockCost = sk.unlockCostShards || 5;
                    const maxSkillLv = getMaxSkillLevel(state);
                    const lv = Math.min(maxSkillLv, state.skillLevels[sk.id] ?? 1);
                    const isSkillMaxLv = lv >= maxSkillLv;
                    const rarity = state.skillRarities?.[sk.id] ?? 'common';
                    const stars = state.skillStars?.[sk.id] ?? 0;
                    const rarCfg = RARITY_CONFIG[rarity];
                    const nextRarity = getNextSkillRarity(rarity);
                    const starCost = getSkillStarShardCost(rarity);
                    const ascendCost = getSkillAscendShardCost(rarity);
                    const isMaxAscended = stars >= SKILL_MAX_STARS && !nextRarity;
                    const canAscendClick =
                      stars < SKILL_MAX_STARS
                        ? shards >= starCost
                        : Boolean(nextRarity) && shards >= ascendCost;

                    const scaled = getSkillScaling(sk, lv, rarity, stars);
                    const essenceCost = getSkillUpgradeEssenceCost(lv);
                    const goldCost = getSkillUpgradeGoldCost(lv);

                    return (
                      <div
                        key={sk.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-[#131722] border border-slate-700"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SkillEmblem
                            skill={sk}
                            size={40}
                            level={lv}
                            rarity={rarity}
                            stars={stars}
                            unlocked={unlocked}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate flex items-center gap-1.5 flex-wrap">
                              <span>{sk.name}</span>
                              {unlocked && (
                                <>
                                  <span className={`text-[10px] font-extrabold ${rarCfg.text}`}>
                                    {rarCfg.label}
                                  </span>
                                  <span className="text-[10px] text-yellow-300 font-mono-num">
                                    {'★'.repeat(stars)}
                                    {'☆'.repeat(SKILL_MAX_STARS - stars)}
                                  </span>
                                  <span className="text-amber-300 font-mono-num">Lv.{lv}</span>
                                </>
                              )}
                            </div>
                            <div className="text-[11px] font-mono-num text-slate-400 flex items-center gap-1.5 flex-wrap">
                              <span>
                                {sk.element} · {scaled.flatAtk}+{scaled.atkPercent}% · {getSkillCooldownSec(sk)}s
                              </span>
                              {scaled.healPercent ? <span>· +{scaled.healPercent}% HP</span> : null}
                              {unlocked ? (
                                <span className="text-sky-300 font-bold">· Shards {shards}</span>
                              ) : (
                                <span className="text-slate-400">· Pray to Unlock</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {unlocked ? (
                          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                            {isSkillMaxLv ? (
                              <span className="px-2 py-1.5 rounded-lg bg-slate-800 text-emerald-300 text-[10px] font-extrabold font-mono-num">
                                MAX Lv.{maxSkillLv}
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={state.skillEssence < essenceCost || state.gold < goldCost}
                                onClick={() => onUpgradeSkill(sk.id)}
                                className="px-2 py-1.5 rounded-lg bg-emerald-400 text-[#0B0E14] text-[11px] font-extrabold font-mono-num inline-flex items-center gap-1 disabled:opacity-40 shrink-0"
                              >
                                <span>Lv+1</span>
                                <span className="inline-flex items-center gap-0.5">
                                  <ResourceSprite kind="skillEssence" size={11} />
                                  <span>{essenceCost}</span>
                                </span>
                                <span className="inline-flex items-center gap-0.5">
                                  <ResourceSprite kind="gold" size={11} />
                                  <span>{goldCost}</span>
                                </span>
                              </button>
                            )}

                            {isMaxAscended ? (
                              <span className="px-2 py-1.5 rounded-lg bg-slate-800 text-amber-300 text-[10px] font-extrabold font-mono-num">
                                MAX · {rarCfg.label} ★{SKILL_MAX_STARS}
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={!canAscendClick}
                                onClick={() => onAscendSkill(sk.id)}
                                className={`px-2 py-1.5 rounded-lg text-[11px] font-extrabold font-mono-num inline-flex items-center gap-1 disabled:opacity-40 shrink-0 ${
                                  stars >= SKILL_MAX_STARS
                                    ? 'bg-amber-400 text-[#0B0E14]'
                                    : 'bg-sky-500 text-white'
                                }`}
                              >
                                {stars >= SKILL_MAX_STARS && nextRarity ? (
                                  <span>
                                    Ascend → {RARITY_CONFIG[nextRarity].label} ({ascendCost})
                                  </span>
                                ) : (
                                  <span>★+1 ({starCost} Shards)</span>
                                )}
                              </button>
                            )}
                          </div>
                        ) : shards >= unlockCost ? (
                          <button
                            type="button"
                            onClick={() => onUnlockSkillWithShards(sk.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-sky-500 text-white text-xs font-extrabold font-mono-num inline-flex items-center gap-1 shrink-0"
                          >
                            <span>Unlock ({unlockCost})</span>
                          </button>
                        ) : (
                          <span className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-400 text-[11px] font-bold shrink-0">
                            Locked
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: FAMILIAR SPIRIT EGG GACHA & GROVE */}
        {activeTab === 'familiar' && (
          <div className="flex flex-col gap-3">
            {!prologueCleared || !state.familiarUnlocked ? (
              <div className="rounded-2xl bg-[#131722] border-2 border-[#0B0E14] p-6 text-center flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-[#1B202C] border border-slate-700 flex items-center justify-center text-emerald-300">
                  <Lock className="w-6 h-6" />
                </div>
                <div className="text-sm font-extrabold font-pixel text-emerald-300">
                  Spirit Egg Hatchery Sealed
                </div>
                <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                  <span className="text-white font-bold">Unlock Act 1</span> to access the Spirit Egg Gacha, awaken Familiars up to 5★, and grow Skill Trees.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-gradient-to-b from-[#122620] to-[#161C29] border-2 border-[#0B0E14] pixel-panel p-3.5 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#0B0E14]/85 border border-emerald-500/50 text-[11px] font-mono-num font-bold text-emerald-300">
                        Egg Pity: {eggPity}/{FAMILIAR_EGG_PITY_CAP} (Guarantees Familiar)
                      </span>
                    </div>
                    {onPetFamiliar && (
                      <button
                        type="button"
                        disabled={!canPetToday}
                        onClick={onPetFamiliar}
                        className={`pixel-btn px-3 py-1.5 rounded-xl border border-[#0B0E14] text-[11px] font-extrabold inline-flex items-center gap-1.5 ${
                          canPetToday
                            ? 'bg-pink-400 text-[#0B0E14] hover:brightness-105'
                            : 'bg-slate-800 text-slate-400 opacity-60'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>
                          {canPetToday
                            ? `Pet ${activeFamiliarObj.name} (+2 Dew)`
                            : 'Petted Today'}
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="w-full max-w-[420px] mx-auto aspect-[280/128] rounded-xl overflow-hidden border-2 border-[#0B0E14] shadow-inner bg-[#0D1F1E]">
                    <PixelSanctuaryStage mode="familiar" burstSignal={eggBurst} />
                  </div>

                  {onPullFamiliarEgg && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={spiritDew < FAMILIAR_EGG_DEW_SINGLE}
                        onClick={() => handleEggPull(1)}
                        className="pixel-btn py-2.5 px-3 rounded-xl bg-slate-100 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
                      >
                        <Egg className="w-3.5 h-3.5" />
                        <span>Hatch ×1</span>
                        <span className="inline-flex items-center gap-1 font-mono-num px-1.5 py-0.5 rounded bg-[#0B0E14] text-cyan-300 text-[10px]">
                          <ResourceSprite kind="spiritDew" size={12} />
                          <span>{FAMILIAR_EGG_DEW_SINGLE}</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={spiritDew < FAMILIAR_EGG_DEW_TEN}
                        onClick={() => handleEggPull(10)}
                        className="pixel-btn py-2.5 px-3 rounded-xl bg-emerald-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
                      >
                        <Egg className="w-3.5 h-3.5" />
                        <span>Hatch ×10</span>
                        <span className="inline-flex items-center gap-1 font-mono-num px-1.5 py-0.5 rounded bg-[#0B0E14] text-emerald-300 text-[10px]">
                          <ResourceSprite kind="spiritDew" size={12} />
                          <span>{FAMILIAR_EGG_DEW_TEN}</span>
                        </span>
                      </button>
                    </div>
                  )}

                  {eggResults && (
                    <div className="rounded-xl bg-[#0D131D] border-2 border-emerald-400/60 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-extrabold font-pixel text-emerald-300">
                          Spirit Eggs Hatched ({eggResults.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => setEggResults(null)}
                          className="text-xs font-bold text-slate-400 hover:text-white"
                        >
                          Close
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {eggResults.map((res) => (
                          <div
                            key={res.id}
                            className={`flex items-center justify-between gap-2 p-2 rounded-xl border ${
                              res.kind === 'familiar'
                                ? 'bg-emerald-950/50 border-emerald-400/80'
                                : 'bg-[#161D2B] border-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {res.familiarId ? (
                                <FamiliarSprite familiarId={res.familiarId} size={34} />
                              ) : (
                                <ResourceSprite
                                  kind={
                                    res.kind === 'familiar'
                                      ? 'spiritDew'
                                      : (res.kind as ResourceKind)
                                  }
                                  size={22}
                                />
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white truncate">
                                  {res.label}
                                </div>
                                <div className="text-[10px] text-slate-300 truncate">
                                  {res.subLabel}
                                </div>
                              </div>
                            </div>
                            {res.newStar && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#0B0E14] text-[10px] font-extrabold font-mono-num shrink-0">
                                {res.newStar}★
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-[#1B202C] border-2 border-[#0B0E14] pixel-panel p-4">
                  <FamiliarTreePanel
                    state={state}
                    onSelectFamiliar={(id) => onSelectFamiliar?.(id)}
                    onHatchFamiliar={onHatchFamiliar}
                    onTrainFamiliar={(id) => onTrainFamiliar?.(id)}
                    onQuickTrainFamiliar={onQuickTrainFamiliar}
                    onUpgradeFamiliarSkill={onUpgradeFamiliarSkill}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: HEARTH & VALENPORT FORTUNE CHEST GACHA */}
        {activeTab === 'camp' && (
          <div className="flex flex-col gap-3">
            {/* Valenport Fortune Chest Repetitive Gacha */}
            <div className="rounded-2xl bg-gradient-to-b from-[#231811] to-[#171B26] border-2 border-[#0B0E14] pixel-panel p-3.5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <div className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-amber-300" />
                    <h3 className="text-xs sm:text-sm font-extrabold font-pixel text-amber-200">
                      Valenport Fortune Chest
                    </h3>
                    {prologueCleared && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/50 text-[10px] font-mono-num font-bold text-amber-300">
                        Patronage Lv.{chestLevel} ({chestXp}/{xpForNextChestLv})
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    {prologueCleared
                      ? `Repeatable harbor chest · ${25 - jackpotProgress} pulls to Guaranteed Epic+ Jackpot`
                      : 'Unlock Act 1 to open Valenport’s repeatable Fortune Chest!'}
                  </p>
                </div>
              </div>

              <div className="w-full max-w-[420px] mx-auto aspect-[280/128] rounded-xl overflow-hidden border-2 border-[#0B0E14] shadow-inner bg-[#1A110B]">
                <PixelSanctuaryStage mode="chest" burstSignal={chestBurst} />
              </div>

              {prologueCleared && onOpenFortuneChest ? (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={!canSingleChest}
                      onClick={() => handleChestPull(1)}
                      className="pixel-btn py-2.5 px-2 rounded-xl bg-slate-100 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1 disabled:opacity-40"
                    >
                      <span>Open ×1</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-300 text-[10px] font-mono-num">
                        {fortuneKeys >= 1 ? '1 Key' : `${FORTUNE_CHEST_GOLD_SINGLE}G`}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={!canTenChest}
                      onClick={() => handleChestPull(10)}
                      className="pixel-btn py-2.5 px-2 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1 disabled:opacity-40"
                    >
                      <span>Open ×10</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-300 text-[10px] font-mono-num">
                        {fortuneKeys >= 10 ? '10 Keys' : `${formatCompact(FORTUNE_CHEST_GOLD_TEN)}G`}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={!canTenChest && !autoRollChest}
                      onClick={() => setAutoRollChest((v) => !v)}
                      className={`pixel-btn py-2.5 px-2 rounded-xl border-2 border-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1 ${
                        autoRollChest
                          ? 'bg-rose-500 text-white'
                          : 'bg-[#B9D86A] text-[#0B0E14] disabled:opacity-40'
                      }`}
                    >
                      <Repeat className={`w-3.5 h-3.5 ${autoRollChest ? 'animate-spin' : ''}`} />
                      <span>{autoRollChest ? 'Stop' : 'Auto ×10'}</span>
                    </button>
                  </div>

                  {chestResults && (
                    <div className="rounded-xl bg-[#0D111A] border-2 border-amber-400/60 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-extrabold font-pixel text-amber-300">
                          Chest Spoils ({chestResults.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => setChestResults(null)}
                          className="text-xs font-bold text-slate-400 hover:text-white"
                        >
                          Close
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {chestResults.map((item) => (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-2 p-2 rounded-xl border ${
                              item.rarity === 'relic' || item.rarity === 'epic' || item.isJackpot
                                ? 'bg-amber-950/50 border-amber-400/80'
                                : item.rarity === 'rare'
                                ? 'bg-sky-950/40 border-sky-500/50'
                                : 'bg-[#151C2B] border-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {item.relicId ? (
                                <RelicSprite relicId={item.relicId} size={28} />
                              ) : item.gearItem ? (
                                <GearIcon
                                  slot={item.gearItem.slot}
                                  variant={item.gearItem.styleVariant}
                                  tier={item.gearItem.tier ?? 1}
                                  size={28}
                                />
                              ) : item.resourceKind ? (
                                <ResourceSprite kind={item.resourceKind} size={20} />
                              ) : (
                                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white truncate">
                                  {item.title}
                                </div>
                                <div className="text-[10px] text-slate-300 truncate">
                                  {item.subLabel}
                                </div>
                              </div>
                            </div>
                            {item.isJackpot && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#0B0E14] text-[9px] font-extrabold shrink-0">
                                JACKPOT
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Continent Relic Vault Link Card */}
                  <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-2.5 flex items-center justify-between gap-2.5 flex-wrap">
                    <div className="flex items-center gap-2 min-w-0">
                      <Crown className="w-4 h-4 text-rose-300 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[11px] font-extrabold font-pixel text-amber-200">
                          Continent Relic Vault
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono-num flex items-center gap-1 flex-wrap">
                          <span>Unlocked {Object.values(state.relics ?? {}).filter((v) => v > 0).length} Relics ·</span>
                          <span className="inline-flex items-center gap-1 text-amber-200 font-bold">
                            <ResourceSprite kind="relicDust" size={11} interactive={false} />
                            <span>{state.relicDust ?? 0} Dust</span>
                          </span>
                          <span>· Summon Sets &amp; Mythics</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('relics')}
                      className="pixel-btn px-3 py-1.5 rounded-xl bg-rose-500 border border-[#0B0E14] text-white text-[11px] font-extrabold whitespace-nowrap"
                    >
                      Open Relics →
                    </button>
                  </div>
                </>
              ) : (
                <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-3 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Unlock Act 1 to access</span>
                </div>
              )}
            </div>

            {/* Campfire Hearth Rest & Supply Wagon */}
            <div className="rounded-2xl bg-[#1B202C] border-2 border-[#0B0E14] pixel-panel p-4 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-950/80 border-2 border-amber-500/60 flex items-center justify-center text-amber-400 shrink-0">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-extrabold font-pixel text-white">
                      Campfire Hearth
                    </span>
                    {state.hearthBlessing && state.hearthBlessing.battlesRemaining > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-orange-950/90 border border-orange-400/60 text-orange-200 text-[9px] font-bold font-mono-num">
                        Warmth +{state.hearthBlessing.atkPct}% ATK · +{state.hearthBlessing.goldPct}% Gold ({state.hearthBlessing.battlesRemaining})
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 font-mono-num mt-0.5">
                    +{goldPerMin}G/m · +{expPerMin} EXP/m · Energy {state.energy}/300
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onRestCampfire}
                  className="pixel-btn px-3 py-2 rounded-xl bg-sky-500 border-2 border-[#0B0E14] text-white text-xs font-extrabold whitespace-nowrap"
                >
                  Rest (+Energy &amp; Buff)
                </button>
                <button
                  type="button"
                  disabled={idleGold < 2 && idleExp < 2}
                  onClick={() => onCollectIdle(idleGold, idleExp)}
                  className="pixel-btn px-3 py-2 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold font-mono-num inline-flex items-center gap-1.5 disabled:opacity-40 whitespace-nowrap"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>{formatCompact(idleGold)}</span>
                </button>
              </div>
            </div>

            {/* Compact Ore Refinery */}
            <div className="rounded-2xl bg-[#1B202C] border-2 border-[#0B0E14] pixel-panel p-3.5 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                <OreLogo tier="ore" size={32} />
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-extrabold font-pixel text-white">
                    <Pickaxe className="w-3.5 h-3.5 text-sky-300" />
                    <span>Ore Refinery</span>
                  </div>
                  <div className="text-[11px] font-mono-num text-slate-400">
                    Ore {state.materials.ore} · Refined {state.materials.refinedOre}
                    {hasTerravoraUnlocked(state) ? ` · Astral ${state.materials.astralOre}` : ''}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={state.materials.ore < 8 || state.gold < 90}
                  onClick={onSmeltRefinedOre}
                  className="pixel-btn py-1.5 px-3 rounded-xl bg-sky-500 border border-[#0B0E14] text-white text-xs font-extrabold font-mono-num disabled:opacity-40"
                >
                  Smelt +1 Ref (8 Ore · 90G)
                </button>
                <button
                  type="button"
                  disabled={state.gold < 120}
                  onClick={onBuyOre}
                  className="pixel-btn py-1.5 px-3 rounded-xl bg-amber-400 border border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold font-mono-num disabled:opacity-40"
                >
                  Buy +2 Ore (120G)
                </button>
              </div>
            </div>
          </div>
        )}
        {/* TAB 4: RELIC VAULT */}
        {activeTab === 'relics' && onPullRelics && onCraftRelicWithDust && (
          <RelicVaultPanel
            state={state}
            onPullRelics={onPullRelics}
            onCraftRelicWithDust={onCraftRelicWithDust}
            onEquipRelicSlot={onEquipRelicSlot}
            onUpgradeRelicSlot={onUpgradeRelicSlot}
          />
        )}
      </div>
    </div>
  );
};
