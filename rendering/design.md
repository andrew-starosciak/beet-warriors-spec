# Rendering System - Design Specification

## Overview

The rendering system handles all visual output for Beet Warriors, implementing colorful pixel art with 2D lighting effects. It must render hundreds of sprites per frame while maintaining visual clarity and smooth performance.

## Requirements

### Functional Requirements

1. **Layer-Based Rendering**
   - Background layer (tilemap or parallax)
   - Enemy layer
   - Player layer
   - Projectile layer (player weapons)
   - Pickup layer (XP orbs, items)
   - Effects layer (explosions, particles, glow)
   - UI layer (HUD overlay)

2. **Sprite Batching**
   - Group draw calls by texture atlas
   - Minimize state changes between draws
   - Support hundreds of sprites per frame

3. **Pixel-Perfect Scaling**
   - Native resolution: 320x180 or 384x216 (16:9)
   - Scale to any window/monitor size without blur
   - Integer scaling preferred, with letterboxing

4. **Lighting Effects**
   - Bloom shader for projectiles and pickups
   - Glow effects on weapons and abilities
   - Optional normal-mapped sprites for fake directional lighting
   - Additive blending for light sources

5. **Post-Processing**
   - Bloom pass for bright objects
   - Subtle vignette effect
   - Optional color grading
   - Screen flash on level-up, damage, elite kills

6. **Full-Screen Playfield**
   - Entire screen is gameplay area
   - HUD overlays gameplay without blocking

7. **UI Elements (HUD Overlay)**
   - Weapon slots display (up to 6 active weapons)
   - XP bar with current level indicator
   - HP bar
   - Run timer (MM:SS format)
   - Kill counter
   - Boss health bar (during boss waves)

8. **Dynamic UI Elements**
   - Floating damage numbers
   - XP pickup indicators (+5, +10, etc.)
   - Level-up overlay with 3-4 upgrade choices
   - Weapon evolution notifications

9. **Visual Feedback**
   - Screen shake on damage/explosions
   - Screen flash on level-up and important events
   - Hit flash on enemies when damaged
   - Pulse effect on collectible items

### Non-Functional Requirements

1. **Performance**
   - 60fps with 500+ sprites on screen
   - Efficient memory usage for textures
   - Fast sprite sorting by layer

2. **Compatibility**
   - Support various aspect ratios (16:9 primary)
   - Handle window resizing gracefully

## Technical Design

### Render Pipeline

```
RenderSystem
├── BeginFrame()
│   ├── Clear screen
│   └── Set up render target (native resolution)
├── DrawLayer(layer)
│   ├── Sort sprites by texture
│   ├── Begin SpriteBatch
│   └── Draw all sprites in layer
├── DrawLighting()
│   ├── Render light sources to light buffer
│   └── Blend with scene
├── PostProcess()
│   ├── Apply bloom
│   ├── Apply vignette
│   └── Apply color grading
├── DrawUI()
│   ├── HUD elements
│   └── Overlays (level-up, pause)
├── EndFrame()
│   ├── Draw render target to screen (scaled)
│   └── Present
```

### Layer System

```csharp
enum RenderLayer
{
    Background = 0,
    Enemies = 1,
    Player = 2,
    Projectiles = 3,
    Pickups = 4,
    Effects = 5,
    Lighting = 6,
    UI = 7
}
```

### Render Target Approach

1. Draw all gameplay to a RenderTarget2D at native resolution
2. Draw lighting to a separate light buffer
3. Combine scene with lighting (multiply or additive blend)
4. Apply post-processing effects
5. Draw UI overlay
6. Scale final output to screen with point sampling

```csharp
// Native resolution (16:9)
const int GameWidth = 384;
const int GameHeight = 216;

// Full-screen playfield
Rectangle PlayfieldBounds = new Rectangle(0, 0, GameWidth, GameHeight);
```

### Lighting System

```csharp
class LightingSystem
{
    RenderTarget2D lightBuffer;
    Effect bloomShader;

    List<Light> activeLights;

    void AddLight(Vector2 position, Color color, float radius, float intensity);
    void RemoveLight(Light light);
    void RenderLights(SpriteBatch spriteBatch);
    void ApplyBloom(RenderTarget2D scene);
}

struct Light
{
    Vector2 Position;
    Color Color;
    float Radius;
    float Intensity;
    bool Flicker;
}
```

### Glow Effect Sources

| Source | Color | Intensity |
|--------|-------|-----------|
| Player projectiles | Weapon-specific | Medium |
| XP orbs (small) | Green | Low |
| XP orbs (large) | Bright green | High |
| Health pickup | Red | Medium |
| Weapon pickup | Gold | High |
| Elite enemies | Purple | Medium |
| Boss | Red/Orange | High |

### Sprite Atlas

- Pack sprites into texture atlases
- Organize by usage (enemies, player, weapons, pickups, UI)
- Use sprite sheet definitions (JSON or XML)

```json
{
  "atlas": "weapons.png",
  "sprites": {
    "beet_blade": { "x": 0, "y": 0, "w": 16, "h": 16 },
    "carrot_missile": { "x": 16, "y": 0, "w": 8, "h": 16 },
    "tomato_splat": { "x": 24, "y": 0, "w": 24, "h": 24 }
  }
}
```

### Screen Effects

```csharp
class ScreenEffects
{
    Vector2 ShakeOffset;
    float ShakeIntensity;
    float ShakeDecay;

    Color FlashColor;
    float FlashAlpha;
    float FlashDecay;

    void TriggerShake(float intensity, float duration);
    void TriggerFlash(Color color, float duration);
    void Update(float deltaTime);
    Vector2 GetShakeOffset();
}
```

### UI Layout

```
+------------------------------------------+
| [Weapon1][Weapon2][Weapon3]    ⏱ 12:34   |
| [Weapon4][Weapon5][Weapon6]    💀 1,234  |
|                                          |
|                                          |
|           (GAMEPLAY AREA)                |
|                                          |
|                                          |
|                                          |
| [████████████░░░░] Lv.15                 |
| [HP████████░░░░░░░░░░░░░░░░░░]           |
+------------------------------------------+
```

### Floating Damage Numbers

```csharp
class DamageNumber
{
    Vector2 Position;
    float Velocity;      // Floats upward
    string Text;
    Color Color;         // White normal, Yellow crit, Red player damage
    float Scale;         // Larger for bigger hits
    float Alpha;         // Fade out over time
    float Lifetime;
}
```

### Level-Up Overlay

```csharp
class LevelUpOverlay
{
    bool IsVisible;
    List<UpgradeOption> Options;  // 3-4 choices
    int SelectedIndex;

    void Show(List<UpgradeOption> options);
    void Hide();
    void Draw(SpriteBatch spriteBatch);
}

class UpgradeOption
{
    string Name;
    string Description;
    Texture2D Icon;
    UpgradeType Type;     // NewWeapon, WeaponLevelUp, Passive
    int CurrentLevel;     // For level-ups
}
```

### Post-Processing Shaders

```hlsl
// Bloom shader (simplified)
float4 BloomPS(float2 texCoord : TEXCOORD0) : COLOR0
{
    float4 color = tex2D(SceneSampler, texCoord);
    float4 bloom = tex2D(BloomSampler, texCoord);
    return color + bloom * BloomIntensity;
}

// Vignette shader
float4 VignettePS(float2 texCoord : TEXCOORD0) : COLOR0
{
    float4 color = tex2D(SceneSampler, texCoord);
    float2 center = texCoord - 0.5;
    float vignette = 1.0 - dot(center, center) * VignetteStrength;
    return color * vignette;
}
```

### MonoGame.Extended Integration: Texture2DAtlas

Use `MonoGame.Extended.Graphics.Texture2DAtlas` and `Texture2DRegion` for consistent texture handling across all systems:

```csharp
// Load atlas from JSON definition
var atlas = Content.Load<Texture2DAtlas>("atlases/weapons");

// Get regions by name (zero-allocation after load)
Texture2DRegion beetBlade = atlas.GetRegion("beet_blade");
Texture2DRegion carrotMissile = atlas.GetRegion("carrot_missile");

// Draw using SpriteBatch extension
spriteBatch.Draw(beetBlade, position, Color.White);
```

**Atlas JSON Format:**
```json
{
  "texture": "weapons.png",
  "regions": [
    { "name": "beet_blade", "x": 0, "y": 0, "width": 16, "height": 16 },
    { "name": "carrot_missile", "x": 16, "y": 0, "width": 8, "height": 16 }
  ]
}
```

**Benefits:**
- Zero-allocation sub-texture references via `Texture2DRegion`
- Consistent texture handling across animation, particles, entities
- Integrates with `AnimatedSprite` for frame-based animation
- SpriteBatch extension methods for direct region drawing

**Usage Guidelines:**
- Load all atlases at initialization (BootScene or LoadContent)
- Store `Texture2DRegion` references in entity/weapon definitions
- Use atlas per category: `enemies.atlas`, `weapons.atlas`, `pickups.atlas`, `ui.atlas`

## Integration Points

- **Weapon System**: Weapon projectiles have associated light/glow
- **Entity System**: Entities provide sprite, position, and light data
- **Wave System**: Boss spawns trigger special visual effects

## Acceptance Criteria

- [ ] Layer-based rendering with correct draw order
- [ ] Pixel-perfect scaling at any window size
- [ ] Render target approach working correctly
- [ ] Sprite atlas loading and drawing
- [ ] Bloom shader implemented for glow effects
- [ ] Light sources render and blend correctly
- [ ] Vignette post-processing effect
- [ ] Screen shake effect implemented
- [ ] Screen flash effect implemented
- [ ] HUD displays: weapon slots, XP bar, HP bar, timer, kills
- [ ] Floating damage numbers work
- [ ] Level-up overlay displays upgrade choices
- [ ] 60fps maintained with 500+ sprites
