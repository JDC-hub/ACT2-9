import React from 'react';
import { Gem, Save, Sparkles, Layers } from 'lucide-react';
import type { EquipSlot, GameState, GearItem, MaterialBag } from '../types/game';
import {
  EARTH_BORN_GEMS,
  REROLL_PITY_MAX,
  canAffordGem,
  computeActiveMythicSets,
  getDefaultLoadoutPresetName,
  isMythicPlus,
} from '../data/phase2Systems';

interface LoadoutPresetStripProps {
  state: GameState;
  onSavePreset: (slotIndex: number) => void;
  onLoadPreset: (slotIndex: number) => void;
}

export const LoadoutPresetStrip: React.FC<LoadoutPresetStripProps> = ({
  state,
  onSavePreset,
  onLoadPreset,
}) => {
  const presets = state.loadoutPresets ?? [null, null, null];
  return (
    <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#10141C]/90 border border-slate-700/80">
      <Layers className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      <span className="text-[10px] font-pixel font-bold text-slate-300 uppercase shrink-0 hidden sm:inline">
        Loadouts
      </span>
      <div className="flex items-center gap-1 flex-1 min-w-0">
        {[0, 1, 2].map((idx) => {
          const p = presets[idx];
          const label = p?.name || getDefaultLoadoutPresetName(idx);
          return (
            <div key={idx} className="flex items-center gap-0.5 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => onLoadPreset(idx)}
                disabled={!p}
                title={p ? `Load ${label}` : `Save a loadout to slot ${idx + 1} first`}
                className={`flex-1 truncate px-1.5 py-1 rounded text-[10px] font-bold border transition ${
                  p
                    ? 'bg-[#1D2433] border-amber-500/50 text-amber-200 hover:bg-amber-500/20'
                    : 'bg-[#141822] border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                {idx + 1}. {label}
              </button>
              <button
                type="button"
                onClick={() => onSavePreset(idx)}
                title={`Save current Skills, Relics, Familiar & Formation to ${label}`}
                className="p-1 rounded bg-[#1B2130] border border-slate-600 text-slate-300 hover:text-amber-300 hover:border-amber-400"
              >
                <Save className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface MythicSetsAndGemsPanelProps {
  equipped: Record<EquipSlot, GearItem | null>;
  materials: MaterialBag;
  onSocketGem: (slot: EquipSlot, gemId: string) => void;
}

export const MythicSetsAndGemsPanel: React.FC<MythicSetsAndGemsPanelProps> = ({
  equipped,
  materials,
  onSocketGem,
}) => {
  const activeSets = computeActiveMythicSets(equipped);
  const mythicSlots = (Object.entries(equipped) as Array<[EquipSlot, GearItem | null]>).filter(
    ([, item]) => item && isMythicPlus(item.rarity)
  );

  if (mythicSlots.length === 0) {
    return (
      <div className="p-2.5 rounded-lg bg-[#121620] border border-slate-700/70 text-[11px] text-slate-400">
        Mythic+ set bonuses (2pc / 4pc) and Terravora Earth-Born Gem Sockets unlock once you equip
        Mythic rarity gear or higher.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Active Mythic+ Set Bonuses */}
      {activeSets.length > 0 && (
        <div className="p-2 rounded-lg bg-[#121620] border border-amber-500/40 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] font-pixel font-bold text-amber-300 uppercase">
            <Sparkles className="w-3 h-3" />
            <span>Active Mythic+ Sets</span>
          </div>
          {activeSets.map((s) => (
            <div key={s.set.id} className="text-[10px] flex flex-col gap-0.5">
              <div className="font-bold" style={{ color: s.set.accent }}>
                {s.set.name} ({s.count}/4)
              </div>
              <div className={s.has2pc ? 'text-emerald-300' : 'text-slate-500'}>
                2pc: {s.set.twoPcLabel}
              </div>
              <div className={s.has4pc ? 'text-amber-300' : 'text-slate-500'}>
                4pc: {s.set.fourPcLabel}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Earth-Born Gem Sockets + Reroll Pity */}
      <div className="p-2 rounded-lg bg-[#121620] border border-slate-700/80 space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-pixel font-bold text-cyan-300 uppercase">
          <Gem className="w-3 h-3" />
          <span>Earth-Born Gem Sockets (Mythic+)</span>
        </div>
        {mythicSlots.map(([slot, item]) => {
          if (!item) return null;
          const pity = item.rerollPityCount ?? 0;
          const slottedGem = item.gems?.[0];
          return (
            <div key={slot} className="p-2 rounded bg-[#1A202D] border border-slate-700/70 space-y-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-white uppercase">{slot} · {item.name}</span>
                <span className="font-mono-num text-amber-300" title="Guaranteed top-tier substat roll at 6/6">
                  Pity {pity}/{REROLL_PITY_MAX}
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {EARTH_BORN_GEMS.map((gem) => {
                  const isActive = slottedGem === gem.id;
                  const affordable = canAffordGem(materials, gem);
                  return (
                    <button
                      key={gem.id}
                      type="button"
                      disabled={!isActive && !affordable}
                      onClick={() => onSocketGem(slot, gem.id)}
                      title={`${gem.name}: ${gem.effectLabel} (${gem.cost} ${gem.materialLabel})`}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition ${
                        isActive
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : affordable
                          ? 'bg-[#10141C] border-slate-600 text-slate-200 hover:border-amber-400'
                          : 'bg-[#10141C] border-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {gem.short} ({gem.cost})
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
