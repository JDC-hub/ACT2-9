import { HeroClassId } from '../types/game';
import { LanternTone } from '../components/GameArt';

export type StoryVignetteId =
  | 'blight_gate'
  | 'corsair_docks'
  | 'courtyard'
  | 'outskirts'
  | 'lighthouse'
  | 'frost_spire'
  | 'cinder_harbor'
  | 'abyss_rift'
  | 'drowned_crown'
  | 'storm_wall';

export interface StoryDialogueLine {
  speaker: 'vesper' | 'hero' | 'enemy' | 'narrator';
  name: string;
  text: string;
  mageText?: string;
}

export interface StoryBeatDef {
  id: string;
  act: 'prologue' | 'act1';
  kind: 'intro_card' | 'pre_boss' | 'post_boss';
  title: string;
  subtitle: string;
  vignette: StoryVignetteId;
  lanternTone: LanternTone;
  bossPortraitId?: string;
  enemyName?: string;
  lines: StoryDialogueLine[];
  chronicleTitle: string;
  chronicleSummary: string;
}

export interface BattleBarkDef {
  id: string;
  triggerHpPct?: number; // triggers once when boss/enemy HP drops <= pct (or undefined = battle start)
  speaker: 'vesper' | 'boss';
  name: string;
  lanternTone: LanternTone;
  text: string;
}

export const COMPANION_NAME = 'Vesper';
export const COMPANION_TITLE = 'The Lantern-Warden';

export const STORY_BEATS: StoryBeatDef[] = [
  // ==================== PROLOGUE (VALENPORT · LAST BASTION OF PELAGOS) ====================
  {
    id: 'prologue_1_intro',
    act: 'prologue',
    kind: 'intro_card',
    title: 'Prologue · I',
    subtitle: 'The Abyssal Maw & Last Bastion',
    vignette: 'blight_gate',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'narrator',
        name: 'Astralis · The Mid-Ocean',
        text: 'Far out in the central sea, a colossal Portal of Darkness tore open and began spewing endless hordes of twisted monsters up from the Upside-Down.',
      },
      {
        speaker: 'narrator',
        name: 'The Continents of Light',
        text: 'From that roaring breach, monstrous swarms spilled into every Continent of Light, consuming sky-spires, mountain holds, and sunlit coasts alike.',
      },
      {
        speaker: 'narrator',
        name: 'Pelagos · Outer Isles',
        text: 'Soon the tide reached Pelagos. One by one, Mistwatch, Reef Trade City, and Solstice Harbor went dark beneath the advancing swarm.',
      },
      {
        speaker: 'narrator',
        name: 'Valenport · The Last Bastion',
        text: 'Only Valenport refused to yield. Behind its Golden Horn seawalls and blazing harbor lanterns, Valenport now stands as the last bastion in Pelagos.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'Even behind our outer walls, monsters and green Blight are pushing up through the dry cisterns and aqueducts! Hold the marble bridge!',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'If Valenport falls, Pelagos is lost. Every blade and lantern left standing, form on me! We hold the bastion tonight!',
        mageText: 'If Valenport falls, Pelagos goes completely dark. Raise the lantern! I will burn a corridor straight through the swarm.',
      },
    ],
    chronicleTitle: 'Prologue I · The Portal & Last Bastion',
    chronicleSummary:
      'When the Portal of Darkness tore open in the mid-ocean and spewed monsters across all the Continents of Light, the tide swept through Pelagos until Valenport stood alone as the Republic’s last unbroken bastion.',
  },
  {
    id: 'prologue_2_market',
    act: 'prologue',
    kind: 'pre_boss',
    title: 'Prologue · II',
    subtitle: 'Gold Before Blood',
    vignette: 'corsair_docks',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'Look down at the Exchange! Black-Sail Corsairs are swarming the Venetian guild vaults while the outer bell towers still burn!',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'Every sea-road into Valenport is cut off by Darkness beasts, yet someone unlocked the inner water-gates from inside.',
        mageText: 'These cutthroats do not fear the Darkness. Someone promised them a cut of a besieged capital.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'Their captains are hauling gold and sea-charts onto longboats before the seawall can answer.',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'Seal the arches and cut them down. Valenport’s last bastion will not rot from within!',
        mageText: 'Light the canal arches. Not a single traitor leaves this market breathing.',
      },
    ],
    chronicleTitle: 'Prologue II · Betrayal in the Guild Market',
    chronicleSummary:
      'Inside besieged Valenport Market, Corsair raiders breached the Exchange vaults, proving traitors opened a canal gate while monsters battered the outer walls.',
  },
  {
    id: 'prologue_3_courtyard',
    act: 'prologue',
    kind: 'pre_boss',
    title: 'Prologue · III',
    subtitle: 'Flooded Courtyard',
    vignette: 'courtyard',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'The Grand Courtyard fountains have burst green! Rotten mire-beasts are crawling straight up from the sunken cisterns!',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'If they break through the Courtyard, nothing stands between them and the inner keep. Push them back into the mire!',
        mageText: 'Their spore-mist is choking the bell-tower square. Keep the lantern high and drive them back!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'Clear the Gutter-Mire packs! Once the Courtyard bells ring again, our militia can rally to the outer seawall.',
      },
    ],
    chronicleTitle: 'Prologue III · Defense of the Courtyard',
    chronicleSummary:
      'As Blight beasts erupted through Valenport’s sunken cisterns into the Grand Courtyard, the vanguard cleared the square so the city’s bells could rally the seawall militia.',
  },
  {
    id: 'prologue_4_outskirts',
    act: 'prologue',
    kind: 'pre_boss',
    title: 'Prologue · IV',
    subtitle: 'The Aqueduct Steps',
    vignette: 'outskirts',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'narrator',
        name: 'Valenport · Outer Perimeter',
        text: 'Beyond the marble arches lie the Aqueduct Steps, where Darkness scouts and iron-clad siege crews mass along the outer seawall.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'They’re stacking iron rams beneath the causeway. Somewhere offshore, a flagship is lining up for the harbor chain!',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'Break their vanguard on the steps before that fleet reaches the Golden Horn!',
        mageText: 'Scatter their scouts on the aqueduct, then we meet whatever is sailing for our harbor.',
      },
    ],
    chronicleTitle: 'Prologue IV · Clash on the Aqueduct Steps',
    chronicleSummary:
      'Pushing outward to Valenport’s perimeter, the defenders shattered Darkness scouts massing along the Aqueduct Steps just as an enemy flagship approached the harbor.',
  },
  {
    id: 'prologue_5_port_pre',
    act: 'prologue',
    kind: 'pre_boss',
    title: 'Prologue · V',
    subtitle: 'Siegebreaker at the Sea-Chain',
    vignette: 'corsair_docks',
    lanternTone: 'cyan',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'A black warship with cold cyan flame on its prow! It is charging straight through the fog for Valenport’s twin chain towers!',
      },
      {
        speaker: 'enemy',
        name: 'The Siegebreaker',
        text: 'All the Continents of Light burn, and every sister port of Pelagos already kneels! Shatter the Golden Horn chain and extinguish the last bastion!',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'This bastion does not fall tonight! Stand on the seawall and break that prow!',
        mageText: 'Hold the chain towers steady! We sink this dreadnought right at the harbor mouth!',
      },
    ],
    chronicleTitle: 'Prologue V · The Siegebreaker at the Golden Horn',
    chronicleSummary:
      'At Valenport Port, a Darkness siege-ram veiled in cold cyan fire struck the Golden Horn sea-chains to extinguish Pelagos’s last unbroken bastion.',
  },
  {
    id: 'prologue_5_port_post',
    act: 'prologue',
    kind: 'post_boss',
    title: 'The Bastion Holds',
    subtitle: 'Valenport’s Counter-Expedition',
    vignette: 'lighthouse',
    lanternTone: 'cyan',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'The iron prow shatters and the sea-chains hold! Valenport still stands, and now every darkened island across Pelagos looks to our lanterns.',
      },
      {
        speaker: 'narrator',
        name: 'Valenport Quay · Dawn',
        text: 'Across the harbor, surviving captains and guildsmiths unfurl the blue-and-gold banners of Pelagos. The last bastion has become the spearhead of reclamation.',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'Muster the expedition on the quay. We march west to relight Mistwatch, free Reef Trade City, and reclaim Pelagos stone by stone!',
        mageText: 'Saving the bastion was only the first spark. Our counter-expedition sails at dawn, starting with Mistwatch’s dead beacon.',
      },
    ],
    chronicleTitle: 'Act I Dawns · The Bastion Launches Outward',
    chronicleSummary:
      'Shattering The Siegebreaker lifted the siege on Pelagos’s last bastion. From Valenport’s docks, the counter-expedition set forth to relight Mistwatch, free Reef Trade City, and reclaim the sunken Republic.',
  },

  // ==================== ACT 1 · PELAGOS COUNTER-EXPEDITION ====================
  {
    id: 'act1_i1_intro',
    act: 'act1',
    kind: 'intro_card',
    title: 'Act I · Counter-Expedition',
    subtitle: 'Relighting Mistwatch',
    vignette: 'lighthouse',
    lanternTone: 'cyan',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'First step out of Valenport. That lighthouse ahead is supposed to guide ships home — instead, it’s burning black and pulling them straight into the rocks.',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'Then we take the cliff and relight the tower. We can’t push on to Reef Trade City while ships are still wrecking behind us.',
        mageText: 'Someone cursed that beacon. Let’s break the spell on the lens and open the western bay.',
      },
    ],
    chronicleTitle: 'Pelagos I-1 · First Beacon Lit',
    chronicleSummary:
      'Stepping out of Valenport, you stormed Mistwatch Cape to break the curse on its lighthouse and save incoming relief ships.',
  },
  {
    id: 'act1_i5_reef_post',
    act: 'act1',
    kind: 'post_boss',
    title: 'Reef Trade City Freed',
    subtitle: 'Not After the Gold',
    vignette: 'drowned_crown',
    lanternTone: 'violet',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'We drove the raiders out and freed the docks — wait. Come look at the treasury. They didn’t touch a single chest of gold. They only took the old maps of the bay.',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'So this was never a raid for loot. They came looking for something hidden under the water.',
        mageText: 'My lantern won’t stop shaking. Whatever those maps point to, it’s buried out east — and they’re already heading there.',
      },
    ],
    chronicleTitle: 'Pelagos I-5 · Missing Maps',
    chronicleSummary:
      'Reef Trade City is free, but untouched gold vaults and stolen bay maps prove the raiders were hunting something buried offshore.',
  },
  {
    id: 'act1_frostcrown_post',
    act: 'act1',
    kind: 'post_boss',
    title: 'Frostcrown Spire',
    subtitle: 'Something Was Watching',
    vignette: 'frost_spire',
    lanternTone: 'violet',
    bossPortraitId: 'frostcrown_spire',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'Did you see Valkor at the end? He wasn’t even looking at us — he was staring straight up at the sky, like he was waiting for orders. Something big is watching this war.',
      },
    ],
    chronicleTitle: 'Frostcrown · Watched From Above',
    chronicleSummary:
      'When Valkor fell, his last gaze fixed on the storm overhead — a chilling sign that a greater master is watching Pelagos.',
  },
  {
    id: 'act1_malakor_escape',
    act: 'act1',
    kind: 'post_boss',
    title: 'Malakor Escapes',
    subtitle: 'The Trail Leads East',
    vignette: 'abyss_rift',
    lanternTone: 'violet',
    enemyName: 'Malakor',
    lines: [
      {
        speaker: 'enemy',
        name: 'Malakor',
        text: 'Take your broken harbors. You’re already too late — the prize we want lies east, in the burning stone of Terravora.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'He just tore a rift right through the air and vanished! Look across the water — there’s a red smoke trail burning straight toward Terravora.',
      },
    ],
    chronicleTitle: 'The Missing Harbinger · The Torn Seam',
    chronicleSummary:
      'Cornered during the counter-expedition, the Rift-Mask Envoy Malakor shattered his anchor and tore open a violet seam, vanishing eastward across the strait.',
  },
  {
    id: 'act1_i13_pyra_pre',
    act: 'act1',
    kind: 'pre_boss',
    title: 'Solstice Harbor · Siege Wall',
    subtitle: 'Pyra’s Burning Blockade',
    vignette: 'cinder_harbor',
    lanternTone: 'cyan',
    bossPortraitId: 'solstice_harbor',
    lines: [
      {
        speaker: 'enemy',
        name: 'Pyra, Cinder Warlord',
        text: 'Back to Valenport, fools! If my iron furnace wall cools tonight, the Siren sleeping offshore wakes!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'Look behind her docks! She wasn’t conquering Solstice Harbor. She built a wall of fire to keep the bay down.',
      },
    ],
    chronicleTitle: 'Pelagos I-13 · Solstice Ash Wall',
    chronicleSummary:
      'At Solstice Harbor, General Pyra choked the eastern docks behind an ash-and-iron blockade: not to invade Pelagos, but to barricade the abyssal sea.',
  },
  {
    id: 'act1_i13_pyra_post',
    act: 'act1',
    kind: 'post_boss',
    title: 'The Black Bay Wakes',
    subtitle: 'Ash Collapses Into Tide',
    vignette: 'drowned_crown',
    lanternTone: 'violet',
    bossPortraitId: 'solstice_harbor',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'Pyra’s ember blockade crumbles to ash, and the sea is rising ink-black. Whatever she feared just broke surface.',
      },
      {
        speaker: 'hero',
        name: 'You',
        text: 'Hold Solstice’s seawall. Valenport’s expedition ends this tide once and for all.',
        mageText: 'The sky above Solstice Bay just went dead silent. Thalassa is rising.',
      },
    ],
    chronicleTitle: 'Pelagos · Collapse of the Solstice Wall',
    chronicleSummary:
      'Breaking Pyra’s blockade shattered the eastern seal; ash cooled into foaming black water as an abyssal presence rose from Solstice Bay.',
  },
  {
    id: 'act1_thalassa_pre',
    act: 'act1',
    kind: 'pre_boss',
    title: 'Act I Finale',
    subtitle: 'The Drowned Siren',
    vignette: 'drowned_crown',
    lanternTone: 'violet',
    bossPortraitId: 'water',
    lines: [
      {
        speaker: 'enemy',
        name: 'Thalassa',
        text: 'One unbroken capital, one fragile spark... you cut down the jailers, never seeing the silk threads above.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'Violet silk rising straight from her crown into the upper storm! Something far higher pulls every wave.',
      },
    ],
    chronicleTitle: 'Thalassa of the Black Bay',
    chronicleSummary:
      'Thalassa emerged from Solstice Bay trailing glowing violet silk into the storm above Astralis, ending the delusion that ordinary warlords led this war.',
  },
  {
    id: 'act1_thalassa_post',
    act: 'act1',
    kind: 'post_boss',
    title: 'Pelagos Reclaimed',
    subtitle: 'The Storm-Wall Parts',
    vignette: 'storm_wall',
    lanternTone: 'violet',
    bossPortraitId: 'water',
    lines: [
      {
        speaker: 'narrator',
        name: 'Solstice Horizon',
        text: 'Thalassa’s tide sinks into obsidian calm. Then the eastern wall of thunder parts, revealing canyon-carved cliffs ablaze with amber lightning.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        text: 'Pelagos breathes freely from Valenport to Solstice Harbor. Beyond that parted storm lies Terravora, along with the torn seam Malakor left behind.',
      },
    ],
    chronicleTitle: 'End of Act I · The Storm-Wall Parts',
    chronicleSummary:
      'Ending Thalassa’s tide united all of Pelagos once more behind Valenport. Ahead, the amber storm-wall parted toward Terravora’s canyons and sun-stone terraces.',
  },
];

export const STORY_BATTLE_BARKS: Record<string, BattleBarkDef[]> = {
  'The Siegebreaker': [
    {
      id: 'bark_siege_start',
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'cyan',
      text: 'Cold cyan fire on the prow! Defend Valenport’s sea-chain!',
    },
    {
      id: 'bark_siege_55',
      triggerHpPct: 55,
      speaker: 'boss',
      name: 'The Siegebreaker',
      lanternTone: 'cyan',
      text: 'The last capital of Pelagos falls tonight!',
    },
  ],
  'Valkor, Void-Warden': [
    {
      id: 'bark_valkor_55',
      triggerHpPct: 55,
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'violet',
      text: 'The ice mirrors an eye high above us.',
    },
  ],
  'Pyra, Cinder Warlord': [
    {
      id: 'bark_pyra_start',
      speaker: 'boss',
      name: 'Pyra',
      lanternTone: 'amber',
      text: 'Do not breach this ash wall! The deep bay is waking!',
    },
    {
      id: 'bark_pyra_50',
      triggerHpPct: 50,
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'violet',
      text: 'She isn’t raiding Solstice. She is holding the sea back.',
    },
  ],
  'Malakor, Rift-Mask Envoy': [
    {
      id: 'bark_malakor_55',
      triggerHpPct: 55,
      speaker: 'boss',
      name: 'Malakor',
      lanternTone: 'violet',
      text: 'A torn seam waits east! You are too slow!',
    },
  ],
  'Thalassa': [
    {
      id: 'bark_thalassa_start',
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'violet',
      text: 'My lantern burned dead violet! Brace for the tide!',
    },
    {
      id: 'bark_thalassa_50',
      triggerHpPct: 50,
      speaker: 'boss',
      name: 'Thalassa',
      lanternTone: 'violet',
      text: 'Silk threads pull every crown in Astralis.',
    },
  ],
};

export function findBattleBarksForUnit(name: string): BattleBarkDef[] {
  const clean = name.trim();
  if (STORY_BATTLE_BARKS[clean]) return STORY_BATTLE_BARKS[clean];
  if (clean.startsWith('Thalassa')) return STORY_BATTLE_BARKS['Thalassa'];
  if (clean.startsWith('Malakor')) return STORY_BATTLE_BARKS['Malakor, Rift-Mask Envoy'];
  if (clean.startsWith('Pyra')) return STORY_BATTLE_BARKS['Pyra, Cinder Warlord'];
  if (clean.startsWith('Valkor')) return STORY_BATTLE_BARKS['Valkor, Void-Warden'];
  return [];
}

export function getHeroStoryText(line: StoryDialogueLine, heroClass: HeroClassId): string {
  if (heroClass === 'mage' && line.mageText) return line.mageText;
  return line.text;
}
