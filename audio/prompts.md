# Audio System - Prompts

## Implementation Prompts

### Music Player
```
Create a MusicPlayer class that streams OGG files using MonoGame.
Implement seamless looping with configurable loop start/end points.
Add crossfade support for transitioning between tracks.
```

### Sound Effects
```
Create a SoundEffectPool that preloads all game sounds at startup.
Implement Play method that reuses SoundEffectInstance objects.
Add volume and pitch parameters for variation.
```

### Beat Tracking
```
Implement a BeatTracker that calculates current beat from playback position.
Fire OnBeat events synchronized to the music BPM.
Add latency compensation for audio output delay.
```

### Volume Control
```
Create an AudioSettings class with master, music, and SFX volumes.
Apply volume changes in real-time without restarting audio.
Persist settings to user preferences file.
```

### Integration
```
Connect BeatTracker to BulletSpawner for rhythm-based patterns.
Trigger sound effects from game events (player shoot, enemy hit, etc).
Add audio feedback for grazing and item collection.
```
