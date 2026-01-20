# Viewport System - Prompts

## Implementation Prompts

### Virtual Resolution Setup
```
Create ViewportConstants with VirtualWidth=384 and VirtualHeight=216.
Set TargetAspect to 16:9 ratio.
Define minimum window size as 2x virtual resolution.
```

### Viewport Manager Core
```
Implement ViewportManager class with screenWidth, screenHeight, viewport, and scale fields.
Create Initialize() method that creates RenderTarget2D at virtual resolution.
Add OnWindowResize() handler that triggers viewport recalculation.
```

### Letterbox/Pillarbox Calculation
```
Implement CalculateViewport() method.
Compare screen aspect ratio to target aspect ratio.
If screen wider: calculate pillarbox (vertical bars on sides).
If screen taller: calculate letterbox (horizontal bars top/bottom).
Store resulting viewport rectangle and scale factor.
```

### Coordinate Conversion
```
Implement ScreenToVirtual() for mouse/touch input conversion.
Subtract viewport offset, then divide by scale.
Implement VirtualToScreen() for UI positioning.
Multiply by scale, then add viewport offset.
Add IsInViewport() bounds check.
```

### Render Pipeline
```
Implement BeginRender() that sets render target to virtual resolution texture.
Clear with background color.
Implement EndRender() that draws scaled texture to screen.
Use SamplerState.PointClamp for pixel-perfect upscaling.
Clear screen to letterbox color before drawing.
```

### Integer Scaling Option
```
Add UseIntegerScaling setting to DisplaySettings.
Implement CalculateViewportIntegerScaled() variant.
Find largest integer scale that fits screen.
Center viewport with remaining space as letterbox.
```

### Display Mode Management
```
Create DisplayMode enum (Windowed, BorderlessFullscreen, ExclusiveFullscreen).
Implement DisplaySettings class with mode, resolution, and VSync options.
Create ApplySettings() method that configures GraphicsDeviceManager.
Handle borderless window styling.
```

### Integration Points
```
Hook viewport resize to GraphicsDevice window events.
Expose viewport rectangle and scale for camera system.
Provide coordinate conversion methods for input system.
Ensure UI rendering uses virtual resolution.
```

### Settings Persistence
```
Save display settings to user preferences.
Load settings on game startup.
Apply settings before first render.
Handle invalid/missing settings gracefully.
```
