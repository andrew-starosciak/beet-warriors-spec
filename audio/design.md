# Audio System - Design Specification

## Overview

The audio system handles music playback and sound effects for bullet heaven gameplay. Music can layer or transition based on game intensity, and sound effects provide satisfying feedback for combat, progression, and pickups.

## Requirements

### Functional Requirements

1. **Music Playback**
   - Stream OGG/Vorbis music files
   - Seamless looping with configurable loop points
   - Crossfade between tracks (normal to boss theme)
   - Pause/resume without audio glitches
   - Optional intensity layers (add tracks as difficulty increases)

2. **Sound Effects**
   - Low-latency playback for responsive feedback
   - Multiple simultaneous sounds (weapons, enemy deaths, pickups)
   - Volume control per sound category
   - Sound pooling to prevent allocation during gameplay
   - Pitch variation for repeated sounds

3. **Audio Categories**
   - Music (run themes, boss themes, menu music)
   - Weapons (each weapon has distinct sound)
   - Combat (enemy hit, enemy death, player damage)
   - Progression (level-up, evolution, upgrade select)
   - Pickups (XP, health, magnet, chest)
   - UI (menu navigation, selection, pause)

4. **Key Audio Events**
   - Level-up jingle (satisfying, celebratory)
   - Evolution fanfare (epic, achievement feel)
   - Boss spawn warning (ominous, building tension)
   - Boss theme transition
   - Death/game over
   - Victory fanfare

5. **Volume Control**
   - Master volume
   - Music volume
   - SFX volume
   - Per-sound volume multipliers

### Non-Functional Requirements

- Sound effect latency under 50ms
- No audio pops or clicks during gameplay
- Efficient memory usage (stream music, preload SFX)
- Graceful handling of many simultaneous sounds

## Technical Design

### Architecture

```
AudioSystem
├── MusicPlayer musicPlayer
├── SoundEffectPool sfxPool
├── float masterVolume
├── float musicVolume
├── float sfxVolume
├── PlayMusic(track, fadeIn)
├── StopMusic(fadeOut)
├── CrossfadeTo(newTrack, duration)
├── PlaySound(soundId, volume, pitch)
├── PlaySoundAtPosition(soundId, position) // Optional spatial
└── Update()

MusicPlayer
├── Song currentTrack
├── Song nextTrack
├── float crossfadeProgress
├── float loopStart, loopEnd
├── Play(track)
├── Pause()
├── CrossfadeTo(track, duration)
└── SetIntensityLayer(layer)

SoundEffectPool
├── Dictionary<string, SoundEffect> sounds
├── SoundEffectInstance[] instancePool
├── int maxSimultaneous
├── Load(soundId, path)
├── Play(soundId, volume, pitch)
├── PlayWithVariation(soundId, volumeRange, pitchRange)
└── StopAll()
```

### Sound Categories

```csharp
enum SoundCategory
{
    Music,
    Weapon,
    Combat,
    Progression,
    Pickup,
    UI,
}

float GetCategoryVolume(SoundCategory category)
{
    return category switch
    {
        Music => musicVolume,
        _ => sfxVolume,
    } * masterVolume;
}
```

### Sound Effect Definitions

#### Weapons
| Sound | Priority | Max Instances | Notes |
|-------|----------|---------------|-------|
| beet_blade_swing | Medium | 3 | Whoosh sound |
| carrot_missile_fire | Medium | 4 | Launch sound |
| tomato_splat | High | 2 | Explosion |
| lettuce_shield_hit | Low | 6 | Contact tick |
| onion_tears_spray | Medium | 2 | Hissing |
| radish_spin | Medium | 1 | Continuous while active |
| corn_pop | Low | 8 | Quick pops |
| pea_shoot | Low | 6 | Rapid fire |

#### Combat
| Sound | Priority | Max Instances | Notes |
|-------|----------|---------------|-------|
| enemy_hit | Low | 8 | Pitch varies |
| enemy_death | Medium | 6 | Satisfying pop |
| elite_death | High | 2 | More impactful |
| boss_hit | Medium | 4 | Chunky impact |
| boss_death | High | 1 | Long, dramatic |
| player_damage | High | 1 | Alarming |
| player_death | High | 1 | Game over sting |

#### Progression
| Sound | Priority | Max Instances | Notes |
|-------|----------|---------------|-------|
| level_up | High | 1 | Celebratory jingle |
| upgrade_select | High | 1 | Confirmation |
| evolution | High | 1 | Epic fanfare |
| weapon_acquired | High | 1 | Achievement feel |

#### Pickups
| Sound | Priority | Max Instances | Notes |
|-------|----------|---------------|-------|
| xp_small | Low | 12 | Quick blip, pitch varies |
| xp_medium | Low | 6 | Slightly longer |
| xp_large | Medium | 3 | More substantial |
| health_pickup | High | 2 | Healing sound |
| magnet_activate | High | 1 | Whoosh/suction |
| chest_open | High | 1 | Treasure sound |

#### UI
| Sound | Priority | Max Instances | Notes |
|-------|----------|---------------|-------|
| menu_move | Medium | 1 | Blip on navigation |
| menu_select | High | 1 | Confirmation |
| menu_back | Medium | 1 | Cancel sound |
| pause | High | 1 | Pause indicator |
| unpause | High | 1 | Resume indicator |

### Sound with Variation

```csharp
void PlayWithVariation(string soundId, float volumeVariance = 0.1f, float pitchVariance = 0.1f)
{
    float volume = 1f + Random.Range(-volumeVariance, volumeVariance);
    float pitch = 1f + Random.Range(-pitchVariance, pitchVariance);
    Play(soundId, volume, pitch);
}

// Usage for repeated sounds like XP pickup
void OnXPCollected(int amount)
{
    if (amount >= 25)
        PlaySound("xp_large");
    else if (amount >= 5)
        PlaySound("xp_medium");
    else
        PlayWithVariation("xp_small", 0.1f, 0.2f); // Varied pitch
}
```

### Music Tracks

| Track | Usage | Loop | BPM |
|-------|-------|------|-----|
| menu_theme | Main menu | Yes | 100 |
| run_start | Beginning of run | Yes | 120 |
| run_intense | Mid-game (5+ min) | Yes | 140 |
| run_desperate | Late-game (20+ min) | Yes | 160 |
| boss_warning | Before boss spawn | No | - |
| boss_theme | During boss fight | Yes | 150 |
| victory | Run complete | No | - |
| game_over | Player death | No | - |

### Music Transitions

```csharp
void HandleMusicTransition(float elapsedTime, bool bossActive)
{
    if (bossActive)
    {
        if (currentTrack != "boss_theme")
            CrossfadeTo("boss_theme", 1f);
        return;
    }

    string targetTrack = elapsedTime switch
    {
        >= 1200 => "run_desperate",  // 20+ min
        >= 300 => "run_intense",     // 5+ min
        _ => "run_start",
    };

    if (currentTrack != targetTrack)
        CrossfadeTo(targetTrack, 2f);
}
```

### Level-Up Sound Sequence

```csharp
void PlayLevelUpSequence()
{
    // Stop weapon sounds briefly
    PauseCategory(SoundCategory.Weapon);

    // Play level-up jingle
    PlaySound("level_up", 1.0f, 1.0f);

    // Resume after overlay closes
    OnUpgradeSelected += () => ResumeCategory(SoundCategory.Weapon);
}
```

### Boss Spawn Sequence

```csharp
void PlayBossSpawnSequence()
{
    // Warning sound
    PlaySound("boss_warning");

    // Fade current music
    FadeOut(currentTrack, 2f);

    // After warning ends, start boss theme
    ScheduleAction(3f, () =>
    {
        PlayMusic("boss_theme", fadeIn: 1f);
    });
}
```

### Sound Priority System

When too many sounds are playing:

```csharp
class SoundPriorityManager
{
    int maxConcurrentSounds = 32;
    List<ActiveSound> activeSounds;

    void Play(SoundRequest request)
    {
        if (activeSounds.Count >= maxConcurrentSounds)
        {
            // Find lowest priority sound
            var lowest = activeSounds.MinBy(s => s.Priority);

            if (request.Priority > lowest.Priority)
            {
                lowest.Stop();
                activeSounds.Remove(lowest);
            }
            else
            {
                return; // Don't play new sound
            }
        }

        var instance = PlayInternal(request);
        activeSounds.Add(instance);
    }
}
```

## Integration Points

- **Weapon System**: Weapons trigger fire sounds
- **Entity System**: Enemy deaths, player damage trigger sounds
- **Wave System**: Boss spawns trigger music transition
- **Rendering**: Level-up overlay triggers jingle

## Acceptance Criteria

- [ ] Music streams from OGG files without loading delay
- [ ] Seamless looping at defined loop points
- [ ] Crossfade between music tracks works smoothly
- [ ] Sound effects play with <50ms latency
- [ ] Multiple sounds can play simultaneously
- [ ] Volume controls work for all categories
- [ ] Level-up jingle plays on level-up
- [ ] Evolution fanfare plays on weapon evolution
- [ ] Boss theme transitions correctly
- [ ] XP pickup sounds have pitch variation
- [ ] Sound priority prevents audio overload
- [ ] No audio artifacts during intense gameplay
