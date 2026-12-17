import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, Lock, Pause, Play, RotateCcw, SkipForward, Sparkles, X } from 'lucide-react';
import { Act2AscensionId, EquipSlot, GameState, GearItem, HeroClassId } from '../types/game';
import { isPrologueCleared } from '../data/gameData';
import {
  COMPANION_NAME,
  STORY_BEATS,
  StoryBeatDef,
  getHeroStoryText,
} from '../data/storyData';
import { CompanionSprite } from './GameArt';
import { CutsceneCanvas } from './CutsceneCanvas';

const SHOT_DURATION_MS = 4600;

export const StoryBeatModal: React.FC<{
  beat: StoryBeatDef;
  heroClass: HeroClassId;
  ascendedClass?: Act2AscensionId | null;
  outfitId: string;
  equipped?: Partial<Record<EquipSlot, GearItem | null>>;
  onComplete: () => void;
}> = ({ beat, heroClass, onComplete }) => {
  const [lineIdx, setLineIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setLineIdx(0);
    setPaused(false);
  }, [beat.id]);

  const currentLine = beat.lines[Math.min(lineIdx, beat.lines.length - 1)];
  const isLast = lineIdx >= beat.lines.length - 1;
  const lineText = getHeroStoryText(currentLine, heroClass);

  // Automated cutscene playback across shots
  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => {
      if (lineIdx < beat.lines.length - 1) {
        setLineIdx((i) => i + 1);
      } else {
        onComplete();
      }
    }, SHOT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [beat.id, beat.lines.length, lineIdx, onComplete, paused]);

  const handleAdvance = () => {
    if (isLast) {
      onComplete();
    } else {
      setLineIdx((i) => i + 1);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="fixed inset-0 z-[85] bg-black/85 flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-2xl rounded-xl bg-[#090C14] border-2 border-[#05070B] pixel-panel overflow-hidden text-white shadow-2xl">
        {/* 16:9 Animated Pixel-Art Cinema */}
        <div className="border-b border-slate-800/80">
          <CutsceneCanvas
            beat={beat}
            heroClass={heroClass}
            shotIndex={lineIdx}
            paused={paused}
            caption={lineText}
            speakerLabel={currentLine.name}
            speakerKind={currentLine.speaker}
          />
        </div>

        {/* Theater Controls */}
        <div className="px-3.5 py-2.5 bg-[#0D111B] flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#161D2E] hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-200 transition"
              title={paused ? 'Resume Cutscene' : 'Pause Cutscene'}
            >
              {paused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-300" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setLineIdx(0);
                setPaused(false);
              }}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded bg-[#161D2E] hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-300 transition"
              title="Restart Scene"
            >
              <RotateCcw className="w-3 h-3" />
            </button>

            <span className="text-[11px] font-mono-num text-slate-400 pl-1">
              Shot {lineIdx + 1}/{beat.lines.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#141A28] hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 hover:text-white transition"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Skip</span>
            </button>

            <button
              type="button"
              onClick={handleAdvance}
              className="pixel-btn px-3.5 py-1.5 rounded-lg bg-[#B9D86A] border-2 border-[#05070B] text-[#05070B] text-xs font-extrabold font-pixel inline-flex items-center gap-1"
            >
              <span>{isLast ? 'Continue' : 'Next'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ChronicleModal: React.FC<{
  state: GameState;
  onReplayBeat: (beat: StoryBeatDef) => void;
  onOpenAct1Guide?: () => void;
  onClose: () => void;
}> = ({ state, onReplayBeat, onOpenAct1Guide, onClose }) => {
  const seen = state.seenStoryBeats ?? [];
  const [filterAct, setFilterAct] = useState<'all' | 'prologue' | 'act1'>('all');
  const prologueCleared = isPrologueCleared(state);

  const isBeatUnlocked = (beat: StoryBeatDef): boolean => {
    if (seen.includes(beat.id)) return true;
    const hs = state.highestStage ?? 1;
    if (beat.id === 'prologue_1_intro') return hs >= 1;
    if (beat.id === 'prologue_2_market') return hs >= 4;
    if (beat.id === 'prologue_3_courtyard') return hs >= 7;
    if (beat.id === 'prologue_4_outskirts') return hs >= 10;
    if (beat.id === 'prologue_5_port_pre') return hs >= 13;
    if (beat.id === 'prologue_5_port_post') {
      return hs >= 18 || state.liberatedNodes.includes('valenport_prologue');
    }
    if (beat.id === 'act1_i1_intro') return hs >= 18;
    if (beat.id === 'act1_i5_reef_post') {
      return hs >= 31 || state.liberatedNodes.includes('reef_trade_city');
    }
    if (beat.id === 'act1_frostcrown_post') return Boolean(state.frostspireNormalCleared);
    if (beat.id === 'act1_malakor_escape') {
      return (
        (state.escapedOrderNodes ?? []).includes('harb_malakor') ||
        (state.defeatedOrderNodes ?? []).includes('harb_malakor')
      );
    }
    if (beat.id === 'act1_i13_pyra_pre') return hs >= 56;
    if (beat.id === 'act1_i13_pyra_post') {
      return state.liberatedNodes.includes('solstice_harbor');
    }
    if (beat.id === 'act1_thalassa_pre' || beat.id === 'act1_thalassa_post') {
      return state.reclaimedContinents.includes('water');
    }
    return false;
  };

  const entries = STORY_BEATS.filter(
    (b) => filterAct === 'all' || b.act === filterAct
  );
  const unlockedCount = STORY_BEATS.filter(isBeatUnlocked).length;

  return (
    <div className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-3">
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-lg bg-[#101521] border-2 border-[#0B0E14] pixel-panel text-white overflow-hidden">
        <div className="px-4 py-3 bg-[#161D2D] border-b-2 border-[#0B0E14] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-amber-300" />
            <div>
              <h3 className="text-sm font-extrabold font-pixel text-amber-200">
                War Chronicle · Animated Cutscenes
              </h3>
              <div className="text-[10px] text-slate-400">
                {COMPANION_NAME} · {unlockedCount}/{STORY_BEATS.length} Recorded
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Chronicle"
            className="w-8 h-8 rounded bg-[#0B0E14] border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Companion Banner & Act Tabs */}
        <div className="px-4 py-2.5 bg-[#0B0E17] border-b border-slate-800 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <CompanionSprite
              size={38}
              lanternTone={
                state.reclaimedContinents.includes('water')
                  ? 'violet'
                  : (state.highestStage ?? 1) >= 18
                  ? 'cyan'
                  : 'amber'
              }
            />
            <span className="text-xs text-slate-300">
              “I chart the lanterns that go out, and the eyes that open behind them.”
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {prologueCleared && onOpenAct1Guide && (
              <button
                type="button"
                onClick={onOpenAct1Guide}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/60 text-sky-200 text-[11px] font-extrabold whitespace-nowrap transition"
              >
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Act I Guide</span>
              </button>
            )}
            <div className="inline-flex items-center gap-1 p-0.5 rounded bg-[#141A29] border border-slate-800">
              {(['all', 'prologue', 'act1'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterAct(tab)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${
                    filterAct === tab
                      ? 'bg-amber-400 text-[#0B0E14]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'prologue' ? 'Prologue' : 'Act I'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chronicle List */}
        <div className="p-4 overflow-y-auto flex flex-col gap-2.5">
          {entries.map((beat) => {
            const unlocked = isBeatUnlocked(beat);
            return (
              <div
                key={beat.id}
                className={`rounded-lg border p-3 flex items-start justify-between gap-3 ${
                  unlocked
                    ? 'bg-[#151B2A] border-slate-700'
                    : 'bg-[#0C1019] border-slate-800/80 opacity-60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold font-pixel">
                    <span
                      className={
                        beat.act === 'prologue' ? 'text-amber-300' : 'text-sky-300'
                      }
                    >
                      {unlocked ? beat.chronicleTitle : `${beat.title} · Sealed`}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    {unlocked
                      ? beat.chronicleSummary
                      : 'Advance the campaign to record this scene.'}
                  </p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => onReplayBeat(beat)}
                    className="pixel-btn px-2.5 py-1.5 rounded bg-[#222B3F] hover:bg-slate-700 border border-[#0B0E14] text-[10px] font-extrabold font-pixel text-amber-200 inline-flex items-center gap-1 shrink-0"
                  >
                    <Play className="w-3 h-3" />
                    <span>Watch</span>
                  </button>
                ) : (
                  <Lock className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
