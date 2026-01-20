# Camera System - Design Specification

## Overview

The camera system controls what portion of the game world is visible on screen. It provides player following, screen effects (shake, zoom), and coordinate transformation between world space and screen space. This is foundational for spawning enemies at screen edges and culling off-screen entities.

## MonoGame.Extended Integration

This system leverages **MonoGame.Extended's OrthographicCamera**:

```csharp
// NuGet package
<PackageReference Include="MonoGame.Extended" Version="4.0.0" />
```

Key classes:
- `OrthographicCamera` - 2D camera with position, rotation, zoom
- Built-in `GetViewMatrix()` for SpriteBatch transform
- `ScreenToWorld()` / `WorldToScreen()` coordinate conversion
- `BoundingRectangle` for visible area

### Using OrthographicCamera

```csharp
using MonoGame.Extended;

class CameraManager
{
    private OrthographicCamera camera;

    public void Initialize(GraphicsDevice graphicsDevice)
    {
        var viewportAdapter = new BoxingViewportAdapter(
            graphicsDevice.GraphicsDevice,
            graphicsDevice,
            ViewportConstants.VirtualWidth,
            ViewportConstants.VirtualHeight);

        camera = new OrthographicCamera(viewportAdapter);
    }

    public void FollowPlayer(Vector2 playerPosition)
    {
        camera.LookAt(playerPosition);
    }

    public Matrix GetViewMatrix() => camera.GetViewMatrix();

    public RectangleF GetVisibleBounds() => camera.BoundingRectangle;

    public Vector2 ScreenToWorld(Vector2 screenPos) => camera.ScreenToWorld(screenPos);
    public Vector2 WorldToScreen(Vector2 worldPos) => camera.WorldToScreen(worldPos);
}
```

Note: Screen shake and trauma system should be implemented as a wrapper around OrthographicCamera, adding offset to the camera position before getting the view matrix.

## Requirements

### Functional Requirements

1. **Camera2D Core**
   - Position in world space (Vector2)
   - Optional rotation (usually 0 for this genre)
   - Zoom level (default 1.0)
   - Transform matrix applied to SpriteBatch

2. **Player Follow**
   - Lock camera to player position (center-locked)
   - Player always centered on screen
   - No independent camera panning (VS style)
   - Instant follow (no smoothing for bullet heavens)

3. **World Bounds**
   - Large playfield (e.g., 2000x1124 for 16:9)
   - Camera constrained to world bounds
   - Prevents showing void at world edges

4. **Visible Area Calculation**
   - ViewportWorldBounds() returns visible rectangle
   - Critical for enemy spawn distance calculations
   - Used for off-screen culling

5. **Screen Shake**
   - Trauma-based shake system (0.0 to 1.0)
   - Exponential decay over time
   - Perlin noise for smooth displacement
   - Configurable intensity and frequency

6. **Zoom Control**
   - Dynamic zoom for special events
   - Zoom-in for dramatic moments (boss death, evolution)
   - UI ignores zoom (doesn't scale with camera)
   - Smooth zoom transitions

7. **Coordinate Projection**
   - WorldToScreen() for damage numbers, UI positioning
   - ScreenToWorld() for mouse picking, debug tools
   - Handles zoom and offset correctly

### Non-Functional Requirements

- Camera transform must be calculated once per frame
- Shake calculations efficient (no expensive noise every frame)
- Clear separation between world-space and screen-space rendering

## Technical Design

### Camera2D Class

```csharp
class Camera2D
{
    // Core properties
    Vector2 Position;           // Center of camera in world space
    float Rotation;             // Usually 0 for this game
    float Zoom;                 // 1.0 = normal, 2.0 = 2x zoom in
    float TargetZoom;           // For smooth zoom transitions

    // World bounds (camera can't show beyond these)
    Rectangle WorldBounds;

    // Viewport reference (virtual resolution)
    int ViewportWidth;          // 384
    int ViewportHeight;         // 216

    // Shake system
    float Trauma;               // 0.0 to 1.0, decays over time
    float MaxShakeOffset;       // Max pixels of displacement
    float MaxShakeRotation;     // Max rotation in radians (optional)
    float TraumaDecay;          // Units per second decay
    float ShakeFrequency;       // Noise frequency
    Vector2 ShakeOffset;        // Current frame's shake offset

    // Cached transform matrix
    Matrix TransformMatrix;
    bool isDirty;
}
```

### Initialization

```csharp
void Initialize(int viewportWidth, int viewportHeight, Rectangle worldBounds)
{
    ViewportWidth = viewportWidth;
    ViewportHeight = viewportHeight;
    WorldBounds = worldBounds;

    Position = new Vector2(worldBounds.Width / 2f, worldBounds.Height / 2f);
    Zoom = 1.0f;
    TargetZoom = 1.0f;
    Rotation = 0f;

    Trauma = 0f;
    MaxShakeOffset = 8f;        // 8 pixels max shake
    MaxShakeRotation = 0.02f;   // ~1 degree max rotation
    TraumaDecay = 1.5f;         // Full shake decays in ~0.67 seconds
    ShakeFrequency = 15f;

    isDirty = true;
}
```

### Player Follow

```csharp
void FollowTarget(Vector2 targetPosition)
{
    // Instant follow - player always centered
    Position = targetPosition;

    // Clamp to world bounds
    ClampToWorldBounds();

    isDirty = true;
}

void ClampToWorldBounds()
{
    float halfWidth = ViewportWidth / (2f * Zoom);
    float halfHeight = ViewportHeight / (2f * Zoom);

    // Ensure camera doesn't show outside world
    Position.X = MathHelper.Clamp(
        Position.X,
        WorldBounds.Left + halfWidth,
        WorldBounds.Right - halfWidth);

    Position.Y = MathHelper.Clamp(
        Position.Y,
        WorldBounds.Top + halfHeight,
        WorldBounds.Bottom - halfHeight);
}
```

### Transform Matrix

```csharp
Matrix GetTransformMatrix()
{
    if (isDirty)
    {
        CalculateTransform();
        isDirty = false;
    }
    return TransformMatrix;
}

void CalculateTransform()
{
    Vector2 shakePos = Position + ShakeOffset;

    // Standard 2D camera matrix:
    // 1. Translate to origin
    // 2. Scale (zoom)
    // 3. Rotate
    // 4. Translate to screen center

    TransformMatrix =
        Matrix.CreateTranslation(-shakePos.X, -shakePos.Y, 0) *
        Matrix.CreateScale(Zoom, Zoom, 1) *
        Matrix.CreateRotationZ(Rotation) *
        Matrix.CreateTranslation(ViewportWidth / 2f, ViewportHeight / 2f, 0);
}
```

### Screen Shake

```csharp
void AddTrauma(float amount)
{
    Trauma = Math.Min(1.0f, Trauma + amount);
}

void UpdateShake(float deltaTime, float gameTime)
{
    if (Trauma > 0)
    {
        // Decay trauma over time
        Trauma = Math.Max(0, Trauma - TraumaDecay * deltaTime);

        // Shake amount is trauma squared (exponential falloff)
        float shake = Trauma * Trauma;

        // Use Perlin noise for smooth random offset
        // Offset changes over time based on frequency
        float noiseX = PerlinNoise(gameTime * ShakeFrequency, 0);
        float noiseY = PerlinNoise(0, gameTime * ShakeFrequency);

        ShakeOffset = new Vector2(
            noiseX * MaxShakeOffset * shake,
            noiseY * MaxShakeOffset * shake);

        // Optional rotation shake
        // Rotation = PerlinNoise(gameTime * ShakeFrequency, 100) * MaxShakeRotation * shake;

        isDirty = true;
    }
    else
    {
        ShakeOffset = Vector2.Zero;
    }
}
```

### Zoom Control

```csharp
void SetZoom(float targetZoom, bool instant = false)
{
    TargetZoom = MathHelper.Clamp(targetZoom, 0.5f, 2.0f);

    if (instant)
    {
        Zoom = TargetZoom;
        isDirty = true;
    }
}

void UpdateZoom(float deltaTime)
{
    if (Math.Abs(Zoom - TargetZoom) > 0.001f)
    {
        // Smooth zoom transition
        Zoom = MathHelper.Lerp(Zoom, TargetZoom, 5f * deltaTime);
        isDirty = true;
    }
}
```

### Visible Area

```csharp
Rectangle GetVisibleWorldBounds()
{
    // Calculate the world-space rectangle visible on screen
    float width = ViewportWidth / Zoom;
    float height = ViewportHeight / Zoom;

    return new Rectangle(
        (int)(Position.X - width / 2),
        (int)(Position.Y - height / 2),
        (int)width,
        (int)height);
}

bool IsInView(Vector2 worldPosition, float margin = 0)
{
    var bounds = GetVisibleWorldBounds();
    bounds.Inflate((int)margin, (int)margin);
    return bounds.Contains(worldPosition.ToPoint());
}

bool IsInView(Rectangle worldRect, float margin = 0)
{
    var bounds = GetVisibleWorldBounds();
    bounds.Inflate((int)margin, (int)margin);
    return bounds.Intersects(worldRect);
}
```

### Coordinate Conversion

```csharp
Vector2 WorldToScreen(Vector2 worldPosition)
{
    // Apply camera transform to world position
    Vector3 transformed = Vector3.Transform(
        new Vector3(worldPosition, 0),
        GetTransformMatrix());

    return new Vector2(transformed.X, transformed.Y);
}

Vector2 ScreenToWorld(Vector2 screenPosition)
{
    // Inverse transform: screen position to world
    Matrix inverse = Matrix.Invert(GetTransformMatrix());

    Vector3 transformed = Vector3.Transform(
        new Vector3(screenPosition, 0),
        inverse);

    return new Vector2(transformed.X, transformed.Y);
}
```

### Update Loop

```csharp
void Update(float deltaTime, float gameTime)
{
    UpdateShake(deltaTime, gameTime);
    UpdateZoom(deltaTime);

    // Recalculate transform if anything changed
    if (isDirty)
    {
        CalculateTransform();
        isDirty = false;
    }
}
```

### SpriteBatch Integration

```csharp
// In Game1 or RenderSystem:
void Draw()
{
    // World-space rendering (affected by camera)
    spriteBatch.Begin(
        sortMode: SpriteSortMode.Deferred,
        blendState: BlendState.AlphaBlend,
        samplerState: SamplerState.PointClamp,
        transformMatrix: camera.GetTransformMatrix());

    // Draw world entities (enemies, player, projectiles, pickups)
    DrawWorldEntities();

    spriteBatch.End();

    // Screen-space rendering (NOT affected by camera)
    spriteBatch.Begin(
        samplerState: SamplerState.PointClamp);

    // Draw UI (HUD, damage numbers positioned via WorldToScreen)
    DrawUI();

    spriteBatch.End();
}
```

## Shake Event Guidelines

| Event | Trauma Amount | Notes |
|-------|---------------|-------|
| Player hit | 0.3 | Brief shake |
| Enemy death (normal) | 0.05 | Subtle feedback |
| Enemy death (elite) | 0.2 | Noticeable impact |
| Boss hit | 0.1 | Per-hit feedback |
| Boss death | 0.6 | Major event |
| Level up | 0.0 | No shake (positive event) |
| Explosion | 0.4 | Area damage |

## Integration Points

- **Viewport System**: Provides virtual resolution dimensions
- **Entity System**: Player position for follow, entity positions for culling
- **Spawn Bounds System**: Uses GetVisibleWorldBounds() for spawn calculations
- **UI System**: Uses WorldToScreen() for damage number positioning
- **Rendering System**: Uses transform matrix for world-space drawing

## Acceptance Criteria

- [ ] Camera follows player (instant, center-locked)
- [ ] Transform matrix correctly applied to SpriteBatch
- [ ] Camera clamped to world bounds
- [ ] WorldToScreen() accurately converts coordinates
- [ ] ScreenToWorld() accurately converts coordinates
- [ ] GetVisibleWorldBounds() returns correct rectangle
- [ ] Trauma-based screen shake working
- [ ] Shake decay is smooth (no jarring stops)
- [ ] Zoom transitions smooth
- [ ] UI rendering ignores camera transform
