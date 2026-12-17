import type { EquipSlot, GameState, GearItem, MaterialBag, Rarity, TroopUnitId } from '../types/game';

export const MYTHIC_PLUS_RARITIES: Rarity[] = ['mythic', 'ancient', 'divine'];

export function isMythicPlus(rarity?: Rarity | null): boolean {
  if (!rarity) return false;
  return MYTHIC_PLUS_RARITIES.includes(rarity);
}

// ============================================================
// Mythic+ Set Bonuses (2pc / 4pc ONLY — Common–Legendary stay uncluttered)
// ============================================================
export interface MythicSetDef {
  id: string;
  name: string;
  accent: string;
  twoPcLabel: string;
  fourPcLabel: string;
  twoPc: { atkPct?: number; defPct?: number; hpPct?: number; critRate?: number; skillDmg?: number };
  fourPc: { bossDmgPct?: number; defPen?: number; critDmg?: number; dmgRed?: number; lifesteal?: number };
}

export const MYTHIC_SETS: Record<string, MythicSetDef> = {
  t2_mythic_1: {
    id: 't2_mythic_1',
    name: 'Sunforge Bulwark',
    accent: '#F59E0B',
    twoPcLabel: '+12% DEF & +10% HP',
    fourPcLabel: '+16% Boss DMG & +6% Lifesteal',
    twoPc: { defPct: 12, hpPct: 10 },
    fourPc: { bossDmgPct: 16, lifesteal: 6 },
  },
  t2_mythic_2: {
    id: 't2_mythic_2',
    name: 'Obsidian Arcana',
    accent: '#C084FC',
    twoPcLabel: '+14% Skill DMG & +6% Crit',
    fourPcLabel: '+18% DEF Pen & +28% Crit DMG',
    twoPc: { skillDmg: 14, critRate: 6 },
    fourPc: { defPen: 18, critDmg: 28 },
  },
  default_mythic: {
    id: 'default_mythic',
    name: 'Dawnbreaker Regalia',
    accent: '#38BDF8',
    twoPcLabel: '+10% ATK & +8% HP',
    fourPcLabel: '+14% Boss DMG & +10% DMG Red',
    twoPc: { atkPct: 10, hpPct: 8 },
    fourPc: { bossDmgPct: 14, dmgRed: 10 },
  },
};

export interface ActiveSetSummary {
  set: MythicSetDef;
  count: number;
  has2pc: boolean;
  has4pc: boolean;
}

export function computeActiveMythicSets(
  equipped: Record<EquipSlot, GearItem | null>
): ActiveSetSummary[] {
  const counts: Record<string, number> = {};
  (Object.values(equipped) as Array<GearItem | null>).forEach((item) => {
    if (!item || !isMythicPlus(item.rarity)) return;
    const key = item.setId && MYTHIC_SETS[item.setId] ? item.setId : 'default_mythic';
    counts[key] = (counts[key] ?? 0) + 1;
  });

  return Object.entries(counts)
    .filter(([, count]) => count >= 2)
    .map(([key, count]) => ({
      set: MYTHIC_SETS[key] ?? MYTHIC_SETS.default_mythic,
      count,
      has2pc: count >= 2,
      has4pc: count >= 4,
    }));
}

// ============================================================
// Act II Earth-Born Gem Sockets (Mythic+ Only)
// ============================================================
export type EarthGemId =
  | 'ochre_cdr'
  | 'ironroot_boss'
  | 'slag_pen'
  | 'basalt_leech'
  | 'sunforge_crit';

export interface EarthGemDef {
  id: EarthGemId;
  name: string;
  short: string;
  effectLabel: string;
  color: string;
  materialKey: keyof MaterialBag;
  materialLabel: string;
  cost: number;
  stat: { cdrPct?: number; bossDmgPct?: number; defPen?: number; lifesteal?: number; critDmg?: number };
}

export const EARTH_BORN_GEMS: EarthGemDef[] = [
  {
    id: 'ochre_cdr',
    name: 'Ochre Tempo Gem',
    short: 'CDR',
    effectLabel: '-6% Skill Cooldown',
    color: '#D97706',
    materialKey: 'ochreShard',
    materialLabel: 'Ochre Shard',
    cost: 4,
    stat: { cdrPct: 6 },
  },
  {
    id: 'ironroot_boss',
    name: 'Ironroot Breaker Gem',
    short: 'BOSS',
    effectLabel: '+8% Boss DMG',
    color: '#B45309',
    materialKey: 'ironrootAmber',
    materialLabel: 'Ironroot Amber',
    cost: 3,
    stat: { bossDmgPct: 8 },
  },
  {
    id: 'slag_pen',
    name: 'Slag Pierce Gem',
    short: 'PEN',
    effectLabel: '+7% DEF Pen',
    color: '#EF4444',
    materialKey: 'slagQuartz',
    materialLabel: 'Slag Quartz',
    cost: 3,
    stat: { defPen: 7 },
  },
  {
    id: 'basalt_leech',
    name: 'Basalt Siphon Gem',
    short: 'LCH',
    effectLabel: '+3% Lifesteal',
    color: '#64748B',
    materialKey: 'basaltCore',
    materialLabel: 'Basalt Core',
    cost: 2,
    stat: { lifesteal: 3 },
  },
  {
    id: 'sunforge_crit',
    name: 'Sunforge Prism Gem',
    short: 'CRIT',
    effectLabel: '+15% Crit DMG',
    color: '#FACC15',
    materialKey: 'sunforgeRelic',
    materialLabel: 'Sunforge Relic',
    cost: 1,
    stat: { critDmg: 15 },
  },
];

export const REROLL_PITY_MAX = 6;

export const DEFAULT_PRESET_NAMES = ['Wave Farm', 'Boss Burst', 'Deep Mines'] as const;

export interface TroopFormation {
  front: TroopUnitId | null;
  mid: TroopUnitId | null;
  back: TroopUnitId | null;
}

export function getDefaultLoadoutPresetName(slotIndex: number): string {
  return DEFAULT_PRESET_NAMES[slotIndex] ?? `Preset ${slotIndex + 1}`;
}

export function canAffordGem(materials: MaterialBag, gem: EarthGemDef): boolean {
  return (Number(materials[gem.materialKey]) || 0) >= gem.cost;
}

export function computeGemTotals(equipped: Record<EquipSlot, GearItem | null>) {
  const totals = { cdrPct: 0, bossDmgPct: 0, defPen: 0, lifesteal: 0, critDmg: 0 };
  (Object.values(equipped) as Array<GearItem | null>).forEach((item) => {
    if (!item || !isMythicPlus(item.rarity) || !item.gems?.length) return;
    item.gems.forEach((gemId) => {
      const def = EARTH_BORN_GEMS.find((g) => g.id === gemId);
      if (!def) return;
      totals.cdrPct += def.stat.cdrPct ?? 0;
      totals.bossDmgPct += def.stat.bossDmgPct ?? 0;
      totals.defPen += def.stat.defPen ?? 0;
      totals.lifesteal += def.stat.lifesteal ?? 0;
      totals.critDmg += def.stat.critDmg ?? 0;
    });
  });
  return totals;
}

export function getMythicEquippedCount(state: Pick<GameState, 'equipped'>): number {
  return (Object.values(state.equipped) as Array<GearItem | null>).filter(
    (g) => g && isMythicPlus(g.rarity)
  ).length;
}
