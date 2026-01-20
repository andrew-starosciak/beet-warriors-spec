# Camera System - Prompts

## Implementation Prompts

### Camera2D Core
```
Create Camera2D class with Position, Rotation, Zoom properties.
Add ViewportWidth and ViewportHeight fields from viewport system.
Add WorldBounds rectangle for camera clamping.
Implement dirty flag pattern for efficient transform recalculation.
```

### Transform Matrix
```
Implement GetTransformMatrix() method returning cached Matrix.
Calculate transform: translate to origin, scale by zoom, rotate, translate to viewport center.
Use Matrix.CreateTranslation(), CreateScale(), CreateRotationZ() methods.
Recalculate only when isDirty flag is set.
```

### Player Follow
```
Implement FollowTarget(Vector2 targetPosition) method.
Set camera Position directly to target (instant follow, no lerp).
Call ClampToWorldBounds() after setting position.
Set isDirty flag to trigger transform recalculation.
```

### World Bounds Clamping
```
Implement ClampToWorldBounds() method.
Calculate half-viewport size accounting for zoom.
Use MathHelper.Clamp to keep camera within world bounds.
Ensure no void is visible at world edges.
```

### Visible Area Calculation
```
Implement GetVisibleWorldBounds() returning Rectangle.
Calculate visible width/height based on viewport and zoom.
Center rectangle on camera position.
Used by spawn system and culling.
```

### Screen Shake System
```
Add Trauma field (0.0 to 1.0 range).
Implement AddTrauma(float amount) that caps at 1.0.
Implement UpdateShake() with squared trauma for exponential falloff.
Use Perlin noise (or simplified noise) for smooth random offset.
Apply shake offset in transform matrix calculation.
```

### Zoom Control
```
Add Zoom and TargetZoom fields.
Implement SetZoom(float target, bool instant) method.
Clamp zoom between 0.5 and 2.0.
Implement UpdateZoom() with lerp for smooth transitions.
```

### Coordinate Conversion
```
Implement WorldToScreen(Vector2 worldPos) method.
Use Vector3.Transform with camera transform matrix.
Implement ScreenToWorld(Vector2 screenPos) method.
Use Matrix.Invert() to get inverse transform.
```

### Visibility Checks
```
Implement IsInView(Vector2 worldPos, float margin) method.
Implement IsInView(Rectangle worldRect, float margin) method.
Use GetVisibleWorldBounds() with optional margin inflation.
Used for culling and spawn validation.
```

### Update Loop Integration
```
Implement Update(float deltaTime, float gameTime) method.
Call UpdateShake() with timing parameters.
Call UpdateZoom() for smooth zoom transitions.
Recalculate transform if dirty.
Integrate with Game1.Update() loop.
```

### SpriteBatch Integration
```
Modify rendering to use camera.GetTransformMatrix().
World-space entities use transformed SpriteBatch.Begin().
UI/HUD uses separate SpriteBatch.Begin() without transform.
Ensure correct draw order (world first, then UI).
```
