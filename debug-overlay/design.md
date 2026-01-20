# Debug Overlay - Design Specification

## Overview

The debug overlay displays real-time performance and game state information during development. Shows FPS, entity counts, pool usage, and memory stats.

## Requirements

### Functional Requirements

1. **Performance Metrics**
   - FPS (current, average, min)
   - Frame time (ms)
   - Update time vs Draw time

2. **Entity Counts**
   - Active enemies
   - Active bullets
   - Active particles
   - Active pickups

3. **Pool Statistics**
   - Active/Pooled/Peak for each pool
   - Expansion warnings

4. **Game State**
   - Current scene
   - Run time
   - Player position
   - Time scale

5. **Toggle**
   - F1 or ~ to show/hide
   - Dev builds only

### Non-Functional Requirements

- Minimal performance impact
- Clear, readable layout
- DEBUG build only

## Technical Design

```csharp
#if DEBUG
class DebugOverlay
{
    private SpriteFont font;
    private bool visible = false;
    private float fps;
    private float updateTime;
    private float drawTime;

    public void Toggle() => visible = !visible;

    public void Update(GameTime gameTime)
    {
        if (!visible) return;

        fps = 1f / (float)gameTime.ElapsedGameTime.TotalSeconds;
        // Calculate rolling average
    }

    public void Draw(SpriteBatch spriteBatch)
    {
        if (!visible) return;

        spriteBatch.Begin();

        int y = 10;
        DrawLine($"FPS: {fps:F1}", ref y);
        DrawLine($"Enemies: {PoolManager.Enemies.ActiveCount}", ref y);
        DrawLine($"Bullets: {PoolManager.Bullets.ActiveCount}/{PoolManager.Bullets.TotalCount}", ref y);
        DrawLine($"Particles: {PoolManager.Particles.ActiveCount}", ref y);
        DrawLine($"Scene: {SceneManager.CurrentScene}", ref y);
        DrawLine($"TimeScale: {TimeManager.TimeScale}", ref y);
        DrawLine($"RunTime: {TimeManager.GetRunTimeFormatted()}", ref y);

        spriteBatch.End();
    }

    private void DrawLine(string text, ref int y)
    {
        spriteBatch.DrawString(font, text, new Vector2(10, y), Color.White);
        y += 16;
    }
}
#endif
```

## Integration Points

- **Time System**: FPS, time scale
- **Pool System**: Entity counts
- **Scene System**: Current scene

## Acceptance Criteria

- [ ] FPS counter accurate
- [ ] Entity counts shown
- [ ] Pool stats shown
- [ ] Toggle with F1
- [ ] DEBUG build only
