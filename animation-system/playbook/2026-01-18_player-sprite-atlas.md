# Playbook: A.1 Player Sprite Atlas (Sunnyside World)

## User Request
> Start working on A.1 player sprite - use Sunnyside World asset pack to replace placeholder rectangles with animated player sprites.

**Asset Source:** https://danieldiggle.itch.io/sunnyside
**Decision:** Combine separate animation strips into single sprite sheet

## Scope Boundaries

### MUST DO
- [ ] Task 1: Combine Sunnyside animation strips into single sprite sheet
- [ ] Task 2: Copy combined sprite sheet to Content folder
- [ ] Task 3: Add sprite sheet to Content Pipeline
- [ ] Task 4: Add `GetSunnysidePlayerAnimations()` to EntityAnimations.cs
- [ ] Task 5: Add AnimationFactory field to GameplayScene.cs
- [ ] Task 6: Register sprite sheet and initialize player animation
- [ ] Task 7: Update RenderSystem.DrawPlayer() to use animation
- [ ] Task 8: Test all animation states

### MUST NOT DO
- Add new animation states beyond Idle/Walk/Hurt/Death
- Refactor existing animation system code
- Create helper modules or utilities
- Add enemy sprites (that's A.3)
- Add particle sprites (that's A.2)
- Modify Entity.cs base class
- Add hair variants (future character customization)

## Asset Specifications

**Source Files (Human/base variant):**
| Animation | Source File | Frames | Original Size |
|-----------|-------------|--------|---------------|
| Idle | `IDLE/base_idle_strip9.png` | 9 | 864x64 |
| Walk | `WALKING/base_walk_strip8.png` | 8 | 768x64 |
| Hurt | `HURT/base_hurt_strip8.png` | 8 | 768x64 |
| Death | `DEATH/base_death_strip13.png` | 13 | 1248x64 |

**Combined Sheet Layout:**
- Grid: 13 columns x 4 rows (to fit longest strip: death=13 frames)
- Frame size: 96x64 pixels
- Total size: 1248x256 pixels
- Shorter strips padded with transparency

**Frame Index Mapping (13 columns per row):**
| Animation | Row | Frame Indices |
|-----------|-----|---------------|
| Idle | 0 | 0, 1, 2, 3, 4, 5, 6, 7, 8 |
| Walk | 1 | 13, 14, 15, 16, 17, 18, 19, 20 |
| Hurt | 2 | 26, 27, 28, 29, 30, 31, 32, 33 |
| Death | 3 | 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51 |

## Atomic Tasks

### Task 1: Combine Animation Strips into Single Sprite Sheet
**Action**: Use ImageMagick to combine the 4 animation strips into one sprite sheet

**Asset Path**: `specs/_assets/Sunnyside_World_ASSET_PACK_V2.1/Sunnyside_World_ASSET_PACK_V2.1/Sunnyside_World_Assets/Characters/Human/`

**Commands**:
```bash
# Create output directory
mkdir -p src/BeetWarriors/Content/Sprites/Characters

# Set source path
ASSET_PATH="specs/_assets/Sunnyside_World_ASSET_PACK_V2.1/Sunnyside_World_ASSET_PACK_V2.1/Sunnyside_World_Assets/Characters/Human"

# Pad each strip to 1248 width (13 frames * 96px) and combine vertically
convert \
  \( "$ASSET_PATH/IDLE/base_idle_strip9.png" -gravity West -extent 1248x64 \) \
  \( "$ASSET_PATH/WALKING/base_walk_strip8.png" -gravity West -extent 1248x64 \) \
  \( "$ASSET_PATH/HURT/base_hurt_strip8.png" -gravity West -extent 1248x64 \) \
  \( "$ASSET_PATH/DEATH/base_death_strip13.png" -gravity West -extent 1248x64 \) \
  -append \
  src/BeetWarriors/Content/Sprites/Characters/player_base.png
```

**Verification**:
```bash
file src/BeetWarriors/Content/Sprites/Characters/player_base.png
# Should output: PNG image data, 1248 x 256
```

**Acceptance**:
- Combined sprite sheet exists at `Content/Sprites/Characters/player_base.png`
- Dimensions are 1248x256 pixels
- 4 animation rows visible

**Estimated Lines Changed**: 0 (asset creation only)

---

### Task 2: Verify Combined Sprite Sheet
**Action**: Visually verify the combined sprite sheet is correct

**Verification**:
```bash
# Check file exists and has correct dimensions
identify src/BeetWarriors/Content/Sprites/Characters/player_base.png
```

**Acceptance**:
- File exists
- Dimensions: 1248x256
- All 4 animation rows present

---

### Task 3: Add Sprite Sheet to Content Pipeline
**File**: `src/BeetWarriors/Content/Content.mgcb`
**Action**: Add player sprite sheet reference

**Code to Add**:
```
#begin Sprites/Characters/player_base.png
/importer:TextureImporter
/processor:TextureProcessor
/processorParam:ColorKeyColor=255,0,255,255
/processorParam:ColorKeyEnabled=True
/processorParam:GenerateMipmaps=False
/processorParam:PremultiplyAlpha=True
/processorParam:ResizeToPowerOfTwo=False
/processorParam:MakeSquare=False
/processorParam:TextureFormat=Color
/build:Sprites/Characters/player_base.png
```

**Verification**:
```bash
dotnet build src/BeetWarriors
```

**Acceptance**:
- Build succeeds
- Content.mgcb includes sprite sheet reference

**Estimated Lines Changed**: 10

---

### Task 4: Add Sunnyside Animation Definitions
**File**: `src/BeetWarriors/Animation/EntityAnimations.cs`
**Location**: After existing animation methods
**Action**: Add `GetSunnysidePlayerAnimations()` method

**Code to Add**:
```csharp
/// <summary>
/// Animation definitions for Sunnyside World player sprite sheet.
/// Layout: 13 columns x 4 rows (96x64 per frame)
/// Row 0: Idle (9 frames), Row 1: Walk (8 frames), Row 2: Hurt (8 frames), Row 3: Death (13 frames)
/// </summary>
public static IEnumerable<AnimationDefinition> GetSunnysidePlayerAnimations()
{
    // Row 0: Idle (frames 0-8)
    yield return new AnimationDefinition(
        name: AnimationNames.Idle,
        frameIndices: new[] { 0, 1, 2, 3, 4, 5, 6, 7, 8 },
        frameDuration: 0.12f,
        isLooping: true);

    // Row 1: Walk (frames 13-20, using column offset of 13)
    yield return new AnimationDefinition(
        name: AnimationNames.Walk,
        frameIndices: new[] { 13, 14, 15, 16, 17, 18, 19, 20 },
        frameDuration: 0.1f,
        isLooping: true);

    // Row 2: Hurt/Hit (frames 26-33)
    yield return new AnimationDefinition(
        name: AnimationNames.Hit,
        frameIndices: new[] { 26, 27, 28, 29, 30, 31, 32, 33 },
        frameDuration: 0.08f,
        isLooping: false);

    // Row 3: Death (frames 39-51)
    yield return new AnimationDefinition(
        name: AnimationNames.Death,
        frameIndices: new[] { 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51 },
        frameDuration: 0.1f,
        isLooping: false);
}
```

**Verification**:
```bash
dotnet build src/BeetWarriors
```

**Acceptance**:
- Method `GetSunnysidePlayerAnimations()` exists
- Returns 4 animation definitions (Idle, Walk, Hit, Death)
- Frame indices match combined sprite sheet layout
- Build succeeds

**Estimated Lines Changed**: 32

---

### Task 5: Add AnimationFactory to GameplayScene
**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`
**Location**: Class fields section
**Action**: Add AnimationFactory field

**Code to Add** (in class fields):
```csharp
private AnimationFactory _animationFactory;
```

**Verification**:
```bash
dotnet build src/BeetWarriors
```

**Acceptance**:
- Field `_animationFactory` declared in GameplayScene
- Build succeeds

**Estimated Lines Changed**: 1

---

### Task 6: Register Sprite Sheet and Initialize Player Animation
**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`
**Location**: `LoadContent()` method, after renderer initialization
**Action**: Initialize animation system and player sprite

**Code to Add**:
```csharp
// Initialize animation system
_animationFactory = new AnimationFactory();

// Load and register player sprite sheet (Sunnyside World assets)
var playerTexture = LoadSceneContent<Texture2D>("Sprites/Characters/player_base");
_animationFactory.RegisterSpriteSheet(
    "player_base",
    playerTexture,
    frameWidth: 96,
    frameHeight: 64,
    EntityAnimations.GetSunnysidePlayerAnimations()
);

// Create and assign player animation
var playerSprite = _animationFactory.CreateSprite("player_base", AnimationNames.Idle);
_entities.Player.InitializeAnimation(playerSprite);
```

**Required Using** (if not present):
```csharp
using BeetWarriors.Animation;
using Microsoft.Xna.Framework.Graphics;
```

**Verification**:
```bash
dotnet build src/BeetWarriors
```

**Acceptance**:
- AnimationFactory initialized in LoadContent()
- Player texture loaded with 96x64 frame dimensions
- Player animation initialized
- Build succeeds

**Estimated Lines Changed**: 15

---

### Task 7: Update RenderSystem to Use Entity Animation
**File**: `src/BeetWarriors/Rendering/RenderSystem.cs`
**Location**: `DrawPlayer()` method
**Action**: Replace rectangle drawing with entity animation

**New Code**:
```csharp
private void DrawPlayer(Player player)
{
    if (player.HasAnimation)
    {
        // Use animated sprite with invincibility flash
        Color color = player.IsInvincible && ((int)(player.InvincibilityTimer * 10) % 2 == 0)
            ? Color.Gray
            : Color.White;

        // Determine horizontal flip based on facing direction
        var effects = player.Velocity.X < 0
            ? SpriteEffects.FlipHorizontally
            : SpriteEffects.None;

        player.Animation.Draw(_spriteBatch, player.Position, effects: effects, color: color);
    }
    else
    {
        // Fallback: draw placeholder rectangle if no animation
        int size = (int)(player.HitboxRadius * 2);
        var rect = new Rectangle(
            (int)(player.Position.X - player.HitboxRadius),
            (int)(player.Position.Y - player.HitboxRadius),
            size,
            size
        );

        Color color = player.IsInvincible && ((int)(player.InvincibilityTimer * 10) % 2 == 0)
            ? Color.Gray
            : Color.White;

        _spriteBatch.Draw(_pixelTexture, rect, color);
    }
}
```

**Verification**:
```bash
dotnet build src/BeetWarriors
```

**Acceptance**:
- DrawPlayer() checks HasAnimation before rendering
- Uses player.Animation.Draw() for sprite rendering
- Invincibility flash preserved
- Directional flip works
- Fallback to rectangle if no animation
- Build succeeds

**Estimated Lines Changed**: 25

---

### Task 8: Test All Animation States
**Action**: Run the game and verify animations work

**Manual Verification**:
1. `dotnet run --project src/BeetWarriors`
2. **Idle**: Player shows idle animation when stationary (9-frame loop)
3. **Walk**: Player animates when moving (WASD), flips direction
4. **Hurt**: (Requires damage source)
5. **Death**: (Requires HP depletion)

**Acceptance**:
- Game runs without crashes
- Player sprite visible (not white rectangle)
- Idle animation loops smoothly
- Walk animation plays when moving
- Sprite flips horizontally based on movement direction

**Estimated Lines Changed**: 0 (testing only)

---

## Verification Checklist

After ALL tasks completed:
- [ ] `dotnet build src/BeetWarriors` succeeds with 0 errors
- [ ] `player_base.png` exists in Content/Sprites/Characters/ (1248x256)
- [ ] Content.mgcb includes player_base.png
- [ ] `EntityAnimations.GetSunnysidePlayerAnimations()` exists
- [ ] `GameplayScene._animationFactory` field exists
- [ ] `GameplayScene.LoadContent()` registers sprite and inits player
- [ ] `RenderSystem.DrawPlayer()` uses animation system
- [ ] Game runs and shows animated player sprite
- [ ] No new files created outside listed scope

## Rollback Plan

If verification fails:
1. Revert code changes: `git checkout -- src/BeetWarriors/`
2. Keep sprite asset if working
3. Review error messages
4. Re-run TaskMaster with failure context

## Dependencies

- **Requires**: ImageMagick (for sprite sheet creation)
- **Asset Path**: `specs/_assets/Sunnyside_World_ASSET_PACK_V2.1/`
- **Blocks**: A.3 Enemy sprites (Goblin/Skeleton use same workflow)
