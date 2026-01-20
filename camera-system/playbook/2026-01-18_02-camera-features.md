# Playbook: Camera Features

**Date**: 2026-01-18
**Estimated Time**: 45-60 minutes
**Tasks Covered**: Todo items 3, 4, 6, 7

## Objective

Implement the core camera features: player following with world bounds clamping, visible area calculation, coordinate conversion (world-to-screen and screen-to-world), and zoom control with smooth transitions.

## Prerequisites

- Playbook `2026-01-18_01-camera2d-core.md` completed
- Camera2D.cs exists with core properties and transform matrix

## Files to Modify

| File | Action |
|------|--------|
| `src/BeetWarriors/Camera/Camera2D.cs` | Modify - add methods |

## Implementation Steps

### Step 1: Add Player Follow Methods

Add these methods to `Camera2D.cs`:

```csharp
/// <summary>
/// Follows a target position (typically the player).
/// Uses instant follow (no lerp) - player always centered.
/// </summary>
/// <param name="targetPosition">World position to follow</param>
public void FollowTarget(Vector2 targetPosition)
{
    Position = targetPosition;
    ClampToWorldBounds();
    SetDirty();
}

/// <summary>
/// Clamps camera position to world bounds, preventing the camera
/// from showing areas outside the world.
/// </summary>
private void ClampToWorldBounds()
{
    // Calculate the half-size of the visible area at current zoom
    float halfWidth = ViewportWidth / (2f * Zoom);
    float halfHeight = ViewportHeight / (2f * Zoom);

    // Clamp position so visible area stays within world bounds
    float clampedX = MathHelper.Clamp(
        Position.X,
        WorldBounds.Left + halfWidth,
        WorldBounds.Right - halfWidth);

    float clampedY = MathHelper.Clamp(
        Position.Y,
        WorldBounds.Top + halfHeight,
        WorldBounds.Bottom - halfHeight);

    Position = new Vector2(clampedX, clampedY);
}
```

### Step 2: Add Visible Area Calculation Methods

Add these methods for determining what's visible on screen:

```csharp
/// <summary>
/// Gets the world-space rectangle that is currently visible on screen.
/// </summary>
/// <returns>Rectangle in world coordinates representing the visible area</returns>
public Rectangle GetVisibleWorldBounds()
{
    // Calculate visible size based on viewport and zoom
    float width = ViewportWidth / Zoom;
    float height = ViewportHeight / Zoom;

    return new Rectangle(
        (int)(Position.X - width / 2),
        (int)(Position.Y - height / 2),
        (int)width,
        (int)height);
}

/// <summary>
/// Checks if a world position is within the camera's visible area.
/// </summary>
/// <param name="worldPosition">Position to check</param>
/// <param name="margin">Extra margin around visible area (useful for spawning)</param>
/// <returns>True if the position is visible (plus margin)</returns>
public bool IsInView(Vector2 worldPosition, float margin = 0)
{
    var bounds = GetVisibleWorldBounds();

    // Expand bounds by margin
    if (margin != 0)
    {
        bounds.Inflate((int)margin, (int)margin);
    }

    return bounds.Contains(worldPosition.ToPoint());
}

/// <summary>
/// Checks if a world rectangle intersects with the camera's visible area.
/// </summary>
/// <param name="worldRect">Rectangle to check</param>
/// <param name="margin">Extra margin around visible area</param>
/// <returns>True if the rectangle is at least partially visible</returns>
public bool IsInView(Rectangle worldRect, float margin = 0)
{
    var bounds = GetVisibleWorldBounds();

    if (margin != 0)
    {
        bounds.Inflate((int)margin, (int)margin);
    }

    return bounds.Intersects(worldRect);
}
```

### Step 3: Add Coordinate Conversion Methods

Add methods to convert between world and screen coordinates:

```csharp
/// <summary>
/// Converts a world position to screen position.
/// Useful for positioning UI elements (damage numbers, indicators).
/// </summary>
/// <param name="worldPosition">Position in world space</param>
/// <returns>Position in screen space (native resolution)</returns>
public Vector2 WorldToScreen(Vector2 worldPosition)
{
    // Apply camera transform to convert world -> screen
    Vector3 transformed = Vector3.Transform(
        new Vector3(worldPosition, 0),
        GetTransformMatrix());

    return new Vector2(transformed.X, transformed.Y);
}

/// <summary>
/// Converts a screen position to world position.
/// Useful for mouse picking, debug tools.
/// </summary>
/// <param name="screenPosition">Position in screen space (native resolution)</param>
/// <returns>Position in world space</returns>
public Vector2 ScreenToWorld(Vector2 screenPosition)
{
    // Invert the transform matrix to convert screen -> world
    Matrix inverse = Matrix.Invert(GetTransformMatrix());

    Vector3 transformed = Vector3.Transform(
        new Vector3(screenPosition, 0),
        inverse);

    return new Vector2(transformed.X, transformed.Y);
}
```

### Step 4: Add Zoom Control Methods

Add methods for controlling camera zoom:

```csharp
// Zoom constants
private const float MinZoom = 0.5f;
private const float MaxZoom = 2.0f;
private const float ZoomLerpSpeed = 5f;

/// <summary>
/// Sets the target zoom level with optional instant application.
/// </summary>
/// <param name="targetZoom">Desired zoom level (0.5 to 2.0)</param>
/// <param name="instant">If true, zoom is applied immediately</param>
public void SetZoom(float targetZoom, bool instant = false)
{
    TargetZoom = MathHelper.Clamp(targetZoom, MinZoom, MaxZoom);

    if (instant)
    {
        Zoom = TargetZoom;
        ClampToWorldBounds(); // Re-clamp since visible area changed
        SetDirty();
    }
}

/// <summary>
/// Updates zoom level, smoothly interpolating toward target.
/// Call this from the main Update method.
/// </summary>
/// <param name="deltaTime">Time since last frame in seconds</param>
internal void UpdateZoom(float deltaTime)
{
    if (Math.Abs(Zoom - TargetZoom) > 0.001f)
    {
        // Smooth lerp toward target zoom
        Zoom = MathHelper.Lerp(Zoom, TargetZoom, ZoomLerpSpeed * deltaTime);

        // Re-clamp to world bounds since visible area changed
        ClampToWorldBounds();
        SetDirty();
    }
}
```

### Step 5: Update Position Property

Modify the Position property to allow the SetDirty pattern to work properly:

```csharp
// Change Position from auto-property to backing field
private Vector2 _position;

public Vector2 Position
{
    get => _position;
    private set => _position = value;
}
```

Also update the constructor to use `_position` directly:

```csharp
// In constructor, change:
Position = new Vector2(WorldBounds.Width / 2f, WorldBounds.Height / 2f);
// To:
_position = new Vector2(WorldBounds.Width / 2f, WorldBounds.Height / 2f);
```

### Complete Camera2D.cs After This Playbook

After completing these steps, the Camera2D class should have:

- Core properties (Position, Rotation, Zoom, TargetZoom, WorldBounds)
- Transform matrix with dirty flag caching
- `FollowTarget()` for player following
- `ClampToWorldBounds()` for world boundary enforcement
- `GetVisibleWorldBounds()` for spawn/cull calculations
- `IsInView()` overloads for visibility checks
- `WorldToScreen()` and `ScreenToWorld()` for coordinate conversion
- `SetZoom()` and `UpdateZoom()` for zoom control

## Verification

Test the following scenarios:

1. **Build succeeds**:
   ```bash
   dotnet build
   ```

2. **Follow target works**: When `FollowTarget()` is called, position updates and clamps to world bounds.

3. **Visible bounds are correct**: At zoom 1.0, visible area should be 384x216 centered on camera position.

4. **Coordinate conversion round-trips**: `ScreenToWorld(WorldToScreen(pos))` should return approximately the original position.

5. **Zoom clamps correctly**: SetZoom with values outside 0.5-2.0 should clamp.

## Acceptance Criteria

- [x] `FollowTarget(Vector2)` instantly moves camera to target
- [x] `ClampToWorldBounds()` prevents showing void
- [x] Zoom level affects clamp boundary calculation
- [x] `GetVisibleWorldBounds()` returns correct Rectangle
- [x] `IsInView(Vector2, float)` works with margin parameter
- [x] `IsInView(Rectangle, float)` overload works
- [x] `WorldToScreen()` applies camera transform correctly
- [x] `ScreenToWorld()` uses inverted transform
- [x] `SetZoom()` clamps to 0.5-2.0 range
- [x] `UpdateZoom()` smoothly interpolates toward TargetZoom
- [x] SetDirty() called when position or zoom changes

## Next Playbook

After this playbook, proceed to `2026-01-18_03-screen-shake.md` to implement the trauma-based screen shake system.
