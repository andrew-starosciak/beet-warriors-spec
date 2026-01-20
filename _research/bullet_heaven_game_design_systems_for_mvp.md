# Bullet Heaven Game Design Systems for MVP Development

Six analyzed games reveal a consistent design grammar: **auto-attacking weapons**, **time-pressure survival**, and **roguelite meta-progression** form the genre's core. However, the systems that separate compelling MVPs from incomplete-feeling prototypes are more nuanced. Vampire Survivors established the template, but subsequent titles differentiate through weapon evolution depth, enemy variety timing, and progression pacing—all critical for "Beet Warriors" planning.

## In-run weapon systems define moment-to-moment satisfaction

The weapon/ability architecture varies dramatically across titles, but all share the principle of **escalating complexity through stacking effects**.

**Vampire Survivors** uses **6 weapon + 6 passive slots** with a defining **evolution system**: max-level weapons combine with specific passives when opening treasure chests to create powerful evolved forms (Whip + Hollow Heart = Bloody Tear). This creates a satisfying mid-run power spike at the 10-minute mark and drives strategic passive selection. Weapons auto-fire with stats including damage, area, speed, amount, duration, pierce, cooldown, and knockback—**8 core stats** that modify feel and effectiveness.

**Halls of Torment** takes an ARPG approach: each of its 14 characters has a **fixed primary weapon** (no weapon acquisition during runs), plus **6 ability slots** acquired from Tomes/Scrolls dropped by elites. Abilities have **branching upgrades** (3 options, pick 2), creating meaningful specialization. This mirrors Diablo's skill customization rather than VS's slot-filling.

**Brotato** innovates with **weapon merging**: two identical weapons of the same tier combine into a higher tier. Its **shop-based economy** between waves replaces in-combat level-ups entirely—materials serve as both currency AND experience. The 6-weapon limit with merging creates tension between raw slot power (6 Tier II weapons) versus focused investment (fewer Tier IV weapons).

**20 Minutes Till Dawn** requires **active aiming and shooting** (not auto-fire), with a **branching upgrade tree** system: 25 trees with ~100 total upgrades organized as T1 → T2a/T2b branches → T3 ultimate. Only one T2 is needed to unlock T3, but players can take both. Weapons evolve at level 20 into one of three specialized forms per gun.

**Soulstone Survivors** features **373+ active skills** requiring manual input and cooldowns—the furthest departure from VS's passive weapons. The **6 active skill slots** can be swapped mid-run, with skills categorized by 27 types (Fire, Ice, Missile, Beam, Summon, etc.) that determine synergy eligibility.

**Death Must Die** uses a **Hades-style god blessing system**: 11 gods with type-specific blessings (Attack, Dash, Strike, Cast, Summon, Passive), limited to 4 gods per run. Blessings have **5 rarity tiers** (Novice → Legendary) with higher rarities appearing only on existing high-tier blessings.

| Game | Weapon Acquisition | Slots | Evolution/Upgrade |
|------|-------------------|-------|-------------------|
| Vampire Survivors | During run (level-up) | 6+6 | Weapon + Passive = Evolution |
| Halls of Torment | Fixed + Abilities | 1+6 | Ability branch upgrades |
| Brotato | Shop purchase | 6 | Tier merging |
| 20 Minutes Till Dawn | Pre-run selection | 1 | Level 20 evolution + tree |
| Soulstone Survivors | During run | 6 | Skill replacement |
| Death Must Die | Blessing selection | Varies | Rarity upgrades |

## Enemy systems require deliberate pacing, not just scaling

All games use **time-based wave intensification**, but the specific mechanics differ significantly.

**Vampire Survivors** spawns enemies in **minute-based waves** with specific enemy types and counts per minute. Enemy stats scale with the Curse modifier. Death enemies (Reapers) spawn at 30 minutes with **65,535 damage** and HP scaling with player level—a hard timer that defines run length. Enemy behaviors include homing, straight-line, and sinusoidal (Medusa) movement patterns.

**Halls of Torment** introduces **champion/elite enemies** (yellow outline) in Agony mode with unique affixes and special abilities. Each of its 5+ halls features distinct enemy rosters (Haunted Caverns: skeletons/slimes; Ember Grounds: scorched souls; Frozen Depths: frost ghouls). Champions spawn based on **Torment Rank + Agony Rank thresholds**—a more granular difficulty system.

**Brotato's** 20-wave structure uses **fixed wave durations** (20 seconds at wave 1, +5 per wave, capped at 60 seconds from wave 10+). Wave 20 boss waves last 90 seconds. Elite/Horde waves only appear at Danger 2+, introducing Buffers (buff nearby enemies) and Healers (heal 100+ HP/wave to nearby monsters).

**20 Minutes Till Dawn** uses **elite enemies** (Squid Monster, Elder, Spawner) that drop character upgrade chests, plus **5 named bosses** (Shub-Niggurath, Shoggoth, Hastur, Reaper, Yog) with distinct mechanics. Boss spawns create **electric barriers** that trap players for ~1 minute, forcing engagement.

**Soulstone Survivors** employs **Lords of the Void** as boss-tier enemies spawning after kill quotas (1-4 per wave, up to 20 total with curses). Higher curse levels introduce **Pillars of Despair** (stationary attackers), **Pillars of Protection** (damage reduction auras), and **Void Presence** (invincible instant-death stalker).

**Death Must Die** follows a **strict timeline**: specific enemies/encounters spawn at exact minute marks (1:00 - Skeleton Archers, 7:00 - Gargoyle bosses, 14:00 - Necromancer, 20:00 - Dracula). Elite enemies have **Barriers** (blue health bar) providing damage reduction until broken.

**Critical insight for MVP**: Enemy variety matters less than **spawn pacing and difficulty curve**. All successful games introduce new enemy types gradually (one new type every 2-3 minutes minimum) and save elite/champion mechanics for post-early-game (after minute 5-7).

## Level-up systems create the core decision loop

The progression system during runs is the genre's most critical engagement mechanism.

**Vampire Survivors** presents **3-4 options** per level (4th slot is Luck-dependent), offering weapons, passives, or upgrades. XP requirements follow specific curves: +10 XP/level until 20, +13 XP/level until 40, +16 XP/level thereafter, with major spikes at levels 20 (+600) and 40 (+2400). **Reroll, Banish, and Skip** mechanics add player agency—Skip grants 20% XP toward next level, encouraging efficiency plays.

**Brotato** separates item acquisition (shop) from stat upgrades (level-up). Level-ups provide **+1 Max HP + stat upgrade choice** (e.g., +3 Melee Damage, +5% Attack Speed). XP formula is Level² × 4, creating quadratic scaling. The shop offers 4 items + 4 weapons with **reroll mechanics** costing 0.75 × wave number, increasing per reroll.

**20 Minutes Till Dawn** offers **5 upgrade choices** per level (reduced to 4 at Darkness 9+), with the key distinction that players can **preview full upgrade trees** before selecting. Only Shana has a reroll ability (character-specific), making character selection affect progression agency.

**Soulstone Survivors** uses a **Power selection system** with rarity tiers (Common → Legendary) determining effect strength. **Conditional Powers** only appear based on current build (need Bleed source to see Bleed synergies). Players get **Reroll, Banish, and Lock charges**—Lock preserves a desired power for next level-up.

**Halls of Torment** employs a **trait rank system**: traits scale in Ranks I-V based on hero level thresholds (Rank II at level 5, Rank III at level 15, etc.). **Memory Potions** allow locking traits to pick multiple from the same category, adding tactical depth.

**Death Must Die** integrates god selection into leveling: taking a blessing locks in that god, and once 3 gods are locked, only those appear. **Dice mechanics** (Banish, Reroll, Alteration) allow steering RNG toward desired builds.

| Game | Choices/Level | Reroll | Banish | Special Mechanics |
|------|--------------|--------|--------|-------------------|
| Vampire Survivors | 3-4 | Yes (limited) | Yes (limited) | Skip for XP |
| Brotato | Shop separate | Yes (costs scale) | Via selling | Weapon merging |
| 20 Minutes Till Dawn | 5 (4 at D9+) | Character-specific | No | Tree preview |
| Soulstone Survivors | Varies | Yes (charges) | Yes (charges) | Lock charges |
| Halls of Torment | 4 | Yes | Via potions | Rank thresholds |
| Death Must Die | 3 | Yes (dice) | Yes (dice) | God locking |

## Damage systems balance complexity with readability

Combat math varies from simple (Vampire Survivors) to complex (Halls of Torment, Soulstone Survivors).

**Vampire Survivors** uses straightforward multiplication: **Final Damage = Base Damage × Might multiplier**. Might stacks additively. There are **no damage types**—all damage is functionally equivalent. Critical hits are enabled only by specific weapons/Arcanas, not a universal system.

**Halls of Torment** introduces **Physical vs Elemental damage types** with distinct status effects: Burn (fire DoT), Electrify (lightning chains/stuns), Frost (slows, explodes at 20 stacks). Critical hits have per-ability chances and damage multipliers. **Over-100% mechanics** use accumulator systems—260% chance alternates patterns of 2-3-2-3-3 applications.

**Brotato** uses **% Damage as multiplicative** applied after flat bonuses, with separate **Melee, Ranged, and Elemental Damage** stats. Life Steal is notably **not percentage of damage**—it's X% chance to heal **1 HP per hit**, capped at 10 HP/second, making fast-attacking weapons optimal for sustain.

**Soulstone Survivors** features the most complex system: Physical vs Magical damage, **critical tiers** (150% crit = guaranteed Tier 1 + 50% Tier 2), and **damage amplifying debuffs** that stack multiplicatively (Brittle, Exposed, Fragility, Weakness). DoTs can critically strike, enabling massive damage with proper builds.

**Death Must Die** includes **status effects per god**: Burning (30 dmg + 1% life/sec), Cursed (66 dmg after 1.6s with 3x spell scaling), Ruptured (60 dmg per range moved). Crits deal **300% damage** baseline.

**MVP recommendation**: Start with simple multiplicative damage (VS model). Add damage types only if synergy systems require them. Avoid complex crit tiers and debuff stacking for MVP.

## Synergy systems drive replayability and build depth

The synergy architecture is what transforms a basic survivors game into one with lasting appeal.

**Vampire Survivors' evolution system** creates explicit synergies: players must learn which passive pairs with which weapon (31+ evolution formulas). This drives wiki engagement and experimentation. **Arcana** (up to 3 per run) add global modifiers that affect specific weapon categories.

**Brotato's character-item tags** create implicit synergies: characters have assigned tags (Chunky → Max HP), making tagged items 5% more likely in shops. **Weapon class bonuses** stack (multiple Gun-class weapons grant Range bonuses), creating natural build directions.

**20 Minutes Till Dawn** uses **explicit synergies** requiring specific prerequisites (12 total synergies like "Gun Mastery = Armed and Ready + Power Shot + Rapid Fire"). **Implicit synergies** also exist through shared stat scaling (movement speed affects both Wind Magic and Dodge).

**Soulstone Survivors** employs **status effect chains**: Slow → Fragility (via Hypothermia), Burn → Slow (Thermal Shock), Poison → Doom → Daze, creating cascading damage. The **Synergetic rune** increases chain power appearances by 50%.

**Death Must Die's** multi-god system creates synergies through **status stacking** (Burned + Cursed + Chilled) and **trigger/payoff mechanics** (one god applies status, another scales from it). Legendary blessing **Malady** spreads all statuses on death, enabling chain reactions.

**Synergy tiers for MVP planning**:
- **Tier 1 (MVP essential)**: Stat-based implicit synergies (damage type + weapon type bonuses)
- **Tier 2 (Post-launch priority)**: Evolution/combination system (weapon + item = upgraded form)
- **Tier 3 (Later content)**: Status effect chains, god/blessing systems

## Meta-progression determines long-term retention

Between-run systems vary dramatically in depth and philosophy.

**Vampire Survivors** uses **PowerUps** (28 total, ~203,000 Gold to max) providing permanent stat bonuses to all characters (+50% Might max, +3 Armor, etc.). Character unlocks require specific achievements. **Golden Eggs** provide infinite character-specific stat increases. **Relics** unlock features (Arcana system, Limit Break).

**Brotato deliberately has NO permanent stat upgrades**—all progression is unlock-based (62 characters, weapons, items). Each run starts fresh. This is a conscious design choice emphasizing skill over grinding.

**Halls of Torment** uses the **Wellkeeper system**: retrieve items during runs → purchase permanently → equip before runs. **Shrine of Blessings** provides permanent stat purchases with scaling costs. The **6-slot equipment system** creates ARPG-style pre-run loadout crafting.

**Soulstone Survivors** features a **Global Skill Tree** (Minor Soulstones currency) and **Character-Specific Skill Trees** (150 points each). **Weapon progression** (5 per character, leveling to Relic rarity) and **Prestige System** (up to 100+ per character) create substantial meta-grind.

**20 Minutes Till Dawn** uses **Runes** (24 total across 8 tiers) as the only permanent progression, purchased with Souls. Minimal but meaningful.

**Death Must Die** employs the **Constellarium** (30+ talents per character, 36 points max) using Cosmic Essence from bosses. **Equipment persists** between runs with ARPG-style rarities (Common → Mythic → Unique).

| Game | Permanent Stats | Equipment | Unlock Depth |
|------|----------------|-----------|--------------|
| Vampire Survivors | Yes (PowerUps) | No | Moderate (40+ characters) |
| Brotato | **No** | No | High (62 characters) |
| Halls of Torment | Yes (Shrine) | Yes (6 slots) | Moderate |
| 20 Minutes Till Dawn | Yes (Runes) | No | Low-Moderate |
| Soulstone Survivors | Yes (Skill Trees) | Yes (Weapons) | High (23 chars × Prestige) |
| Death Must Die | Yes (Talents) | Yes (ARPG loot) | Moderate |

## MVP essentials versus post-launch systems

Based on cross-game analysis, here are the systems ranked by MVP criticality:

### Absolutely required for MVP

1. **Auto-firing weapon system** with 4-6 weapon slots
2. **XP orb collection → level-up → upgrade choice** loop (3-4 options minimum)
3. **Time-based enemy spawning** with escalating difficulty
4. **At least 6-8 distinct enemy types** with varied behaviors (homing, ranged, charging)
5. **Boss encounters** at clear intervals (10-minute mark minimum for 30-minute runs)
6. **Basic stat system**: Damage, Attack Speed, Area, HP, Movement Speed, Pickup Range
7. **Character variety** (3-4 minimum with distinct starting weapons/stats)
8. **Single coherent map** with consistent visual theme
9. **Meta-progression**: Either permanent stats OR unlock system (not necessarily both)
10. **Clear win/loss conditions** with visible timer

### High priority post-MVP additions

1. **Weapon evolution/combination system** (the VS model drives massive engagement)
2. **Reroll/Banish mechanics** for level-up choices
3. **Elite/Champion enemies** with special behaviors
4. **Passive item slots** separate from weapons
5. **Additional maps** (2-3 total for launch)
6. **Achievement-based unlocks** driving content discovery
7. **Difficulty modifiers** (Danger levels, Darkness, Curses)
8. **Status effects** (Burn, Freeze, Poison) with at least basic synergies

### Nice-to-have for post-launch roadmap

1. **God/blessing systems** (Death Must Die, Soulstone Survivors complexity)
2. **Shop-based economy** replacing standard level-ups (Brotato model)
3. **Branching upgrade trees** (20 Minutes Till Dawn model)
4. **Equipment/loadout systems** (Halls of Torment ARPG style)
5. **Prestige/Ascension systems** for long-term grind
6. **Challenge modes** (Endless, Daily runs, Modifiers)
7. **Complex synergy chains** (status effect triggers)
8. **Active aiming** (departure from auto-fire)

## What separates "feels complete" from "feels lacking"

Analysis of player reception across games reveals consistent patterns:

**"Feels complete" MVPs have**:
- **3+ viable build archetypes** discoverable without external guides
- **Clear power curve**: Weak (0-5 min) → Building (5-15 min) → Powerful (15-25 min) → Overwhelming or Dead (25-30 min)
- **At least one "eureka moment"** per run (evolution, synergy discovery, build coming online)
- **Satisfying audio-visual feedback** on damage (screen shake, hit sounds, damage numbers)
- **Pickup magnetism** that feels generous (4+ tile radius)
- **Run variety**: Same character should feel different based on RNG/choices
- **Meaningful post-run reward** (unlock progress, currency, new option)

**"Feels lacking" MVPs typically have**:
- Linear power scaling (no spikes or transformative moments)
- Identical runs regardless of choices
- Unclear why certain choices are better
- No compelling reason to "try one more run"
- Death feels arbitrary rather than understandable
- Empty meta-loop (no visible progress between runs)

---

## Beet Warriors gap analysis

### Current planned systems (per brief)
- 6-8 base weapons with auto-fire and evolution system ✓
- Continuous enemy spawning with time-based scaling ✓
- XP orbs, leveling, upgrade choices (3-4 options) ✓
- Boss waves at 10, 20, 30 minutes ✓
- 6 weapon slot limit ✓
- Meta-progression: character unlocks, permanent stat upgrades ✓
- 15-30 minute run duration ✓

### Critical gaps for MVP

| Gap | Priority | Rationale |
|-----|----------|-----------|
| **Passive item system** | **Critical** | All 6 games have separate passive/stat items. Without passives, evolution system has no catalyst mechanic and builds lack depth. **Recommend: 6 passive slots minimum.** |
| **Reroll/Banish mechanics** | **High** | 5/6 games include these. Without them, bad RNG creates frustrating runs. **Recommend: 3-5 rerolls, 5-10 banishes per run.** |
| **Enemy variety specification** | **High** | Need minimum 8-10 enemy types with distinct behaviors: 3-4 melee (different speeds), 2-3 ranged, 1-2 elites, 1-2 environmental. Current plan unclear on variety. |
| **Death/failure condition** | **High** | Need either Reaper-style hard timer (VS) OR scaling difficulty that eventually overwhelms (Brotato). Current 30-minute boss implies win condition but death pressure unclear. |
| **Pickup range stat** | **Medium-High** | Universal across genre. Critical for flow and build variety. Missing from brief. |
| **Evolution prerequisites** | **Medium-High** | Brief mentions evolution but not catalyst system. VS model (weapon + passive) or 20MTD model (level threshold) needed. **Recommend: Passive item catalysts.** |
| **Character differentiation** | **Medium** | Brief mentions unlocks but not what makes characters different. Need distinct starting weapons AND stats AND possibly unique abilities. |
| **Treasure chest/boss rewards** | **Medium** | Boss waves need tangible rewards (evolution access, rare items, currencies). Currently unspecified. |

### Recommended additions for MVP

**Tier 1 - Must add before launch**:
1. **6 passive item slots** with specific evolution pairings
2. **Reroll system** (3 per run minimum, purchasable via meta-currency)
3. **Banish system** (5 per run minimum)
4. **Pickup Range stat** affecting XP/item collection
5. **At least 3 distinct characters** with different starting weapons AND stat profiles
6. **Elite enemy type** (appears after minute 7-8, higher HP, drops better rewards)
7. **Treasure chest drops** from bosses enabling evolution

**Tier 2 - Strongly recommended for MVP**:
1. **Skip mechanic** (decline level-up for XP bonus toward next level)
2. **Luck stat** affecting drop quality and upgrade rarity
3. **Armor/damage reduction stat** for defensive builds
4. **At least 2 distinct maps** (different visual themes, enemy rosters)
5. **Death screen with run statistics** (kills, damage dealt, time survived, items collected)
6. **One "transformation" mechanic** beyond evolution (Arcana, Blessing, or equivalent)

**Tier 3 - Can wait for post-launch**:
1. Challenge modes (Endless, Hyper, Daily)
2. Achievement system
3. Complex status effect chains
4. Equipment/loadout system
5. Prestige mechanics
6. Additional characters beyond initial 3-4

### Implementation priority matrix

| System | Dev Effort | Player Impact | MVP Priority |
|--------|-----------|---------------|--------------|
| Passive slots + evolution | Medium | Very High | **Must Have** |
| Reroll/Banish | Low | High | **Must Have** |
| Elite enemies | Low | Medium-High | **Must Have** |
| Pickup Range stat | Very Low | Medium | **Must Have** |
| Character differentiation | Medium | High | **Must Have** |
| Skip mechanic | Very Low | Medium | Should Have |
| Luck stat | Low | Medium | Should Have |
| Second map | Medium | Medium | Should Have |
| Challenge modes | Medium | Medium | Nice to Have |
| Status effect chains | High | Medium-High | Nice to Have |
| Equipment system | High | Medium | Post-Launch |

### Final recommendation for Beet Warriors MVP

The current design covers approximately **60-70%** of what's needed for a "feels complete" MVP. The critical missing piece is the **passive item layer**—without it, the evolution system lacks depth and builds become one-dimensional weapon stacking.

**Minimum viable addition set**:
1. Add 6 passive slots with 8-12 passive items
2. Define evolution recipes (each weapon + specific passive = evolved form)
3. Add reroll (3) and banish (5) mechanics
4. Add Pickup Range and Luck stats
5. Add 1 elite enemy type
6. Ensure boss chests can trigger evolutions

With these additions, Beet Warriors would have parity with Vampire Survivors' core loop while the existing evolution system, time-based scaling, and meta-progression provide sufficient differentiation. The 15-30 minute run target is well-calibrated—20 minutes is the genre sweet spot, with 30 minutes reserved for advanced players with strong builds.
