# Playbook: Create ViewportConstants Class

**Date**: 2026-01-18
**Estimated Time**: 15-20 minutes
**Todo Items**: #1 (Create ViewportConstants class)

## Objective

Create a centralized constants class for viewport-related values. This extracts the magic numbers currently in RenderSystem into a dedicated location, preparing for ViewportManager integration.

## Files to Create/Modify

| Action | File Path |
|--------|-----------|
| Create | `/src/BeetWarriors/Viewport/ViewportConstants.cs` |
| Modify | `/src/BeetWarriors/Rendering/RenderSystem.cs` |

## Step-by-Step Implementation

### Step 1: Create the Viewport Directory

Create `/src/BeetWarriors/Viewport/` directory if it doesn't exist.

### Step 2: Create ViewportConstants.cs

Create `/src/BeetWarriors/Viewport/ViewportConstants.cs`:

```csharp
namespace BeetWarriors.Viewport;

/// <summary>
/// Centralized constants for viewport and resolution configuration.
/// </summary>
public static class ViewportConstants
{
    /// <summary>
    /// Virtual/native resolution width. The game is designed for this resolution.
    /// 384x216 is a 16:9 pixel art standard that scales cleanly to 1080p (5x) and 4K (10x).
    /// </summary>
    public const int VirtualWidth = 384;

    /// <summary>
    /// Virtual/native resolution height.
    /// </summary>
    public const int VirtualHeight = 216;

    /// <summary>
    /// Target aspect ratio (16:9).
    /// </summary>
    public const float TargetAspect = 16f / 9f;

    /// <summary>
    /// Minimum window width (2x scale of virtual resolution).
    /// </summary>
    public const int MinWindowWidth = VirtualWidth * 2;  // 768

    /// <summary>
    /// Minimum window height (2x scale of virtual resolution).
    /// </summary>
    public const int MinWindowHeight = VirtualHeight * 2;  // 432

    /// <summary>
    /// Default window scale multiplier.
    /// </summary>
    public const int DefaultWindowScale = 3;
}
```

### Step 3: Update RenderSystem to Use ViewportConstants

Modify `/src/BeetWarriors/Rendering/RenderSystem.cs`:

1. Add using statement at top:
```csharp
using BeetWarriors.Viewport;
```

2. Remove the local constants and update references:

**Remove these lines:**
```csharp
// Native resolution (16:9 pixel art)
public const int NativeWidth = 384;
public const int NativeHeight = 216;
```

**Add new constants that reference ViewportConstants:**
```csharp
// Delegate to ViewportConstants for native resolution
public static int NativeWidth => ViewportConstants.VirtualWidth;
public static int NativeHeight => ViewportConstants.VirtualHeight;
```

3. Update the render target creation to use ViewportConstants:
```csharp
_renderTarget = new RenderTarget2D(
    graphicsDevice,
    ViewportConstants.VirtualWidth,
    ViewportConstants.VirtualHeight,
    // ... rest unchanged
);
```

4. Update `CalculateDestinationRectangle()` to use `ViewportConstants.TargetAspect`:
```csharp
float targetAspect = ViewportConstants.TargetAspect;
```

### Step 4: Verify Game1.cs Still Compiles

Game1.cs uses `RenderSystem.NativeWidth` and `RenderSystem.NativeHeight` - these should still work since we kept them as static properties pointing to ViewportConstants.

## Acceptance Criteria

- [ ] ViewportConstants.cs exists in `/src/BeetWarriors/Viewport/`
- [ ] VirtualWidth = 384, VirtualHeight = 216
- [ ] TargetAspect = 16f/9f
- [ ] MinWindowWidth/Height defined at 2x scale
- [ ] RenderSystem uses ViewportConstants instead of local constants
- [ ] RenderSystem.NativeWidth/NativeHeight still accessible (backwards compat)
- [ ] Project builds successfully (`dotnet build`)
- [ ] Game runs and displays correctly (`dotnet run --project src/BeetWarriors`)

## Testing

1. Build the project: `dotnet build`
2. Run the game: `dotnet run --project src/BeetWarriors`
3. Verify the game window appears at 3x scale (1152x648)
4. Verify the player rectangle renders and moves correctly
