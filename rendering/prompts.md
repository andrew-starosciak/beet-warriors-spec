# Rendering System - Prompts

## Implementation Prompts

### Render Target Setup
```
Set up a RenderTarget2D at 384x448 native resolution.
Draw all game content to this target, then scale to window size.
Use point sampling for pixel-perfect scaling with letterboxing.
```

### Layer System
```
Implement a layer-based rendering system with separate layers for
background, enemies, player, bullets, effects, and UI.
Ensure correct draw order with bullets behind entities.
```

### Sprite Atlas
```
Create a sprite atlas loader that reads sprite definitions from JSON.
Implement a SpriteAtlas class that provides source rectangles by name.
Support multiple atlases for different sprite categories.
```

### Screen Effects
```
Implement screen shake that applies an offset during rendering.
Add screen flash that overlays a color with fading alpha.
Create triggers that can be called from game events.
```

### UI Panel
```
Create the right-side UI panel showing score, lives, bombs, and power.
Use PC-98 style pixel fonts and limited color palette.
Add boss health bar that appears during boss fights.
```

### Post-Processing
```
Implement optional scanline effect as a shader or overlay.
Create a color palette limiting effect for authentic PC-98 look.
Make effects toggleable in game options.
```
