# Playbook: Screen Shake System

**Date**: 2026-01-18
**Estimated Time**: 30-45 minutes
**Tasks Covered**: Todo item 5

## Objective

Implement a trauma-based screen shake system with Perlin/simplex noise for smooth displacement. The shake amount is the square of trauma (exponential falloff), providing satisfying game feel.

## Prerequisites

- Playbooks `01` and `02` completed
- Camera2D.cs has ShakeOffset, Trauma, and related properties

## Files to Modify/Create

| File | Action |
|------|--------|
| `src/BeetWarriors/Camera/Camera2D.cs` | Modify - add shake methods |
| `src/BeetWarriors/Camera/SimplexNoise.cs` | Create - noise implementation |

## Implementation Steps

### Step 1: Create SimplexNoise Utility

Create `src/BeetWarriors/Camera/SimplexNoise.cs` for smooth random displacement:

```csharp
namespace BeetWarriors.Camera;

/// <summary>
/// Simplex noise implementation for smooth screen shake displacement.
/// Based on Stefan Gustavson's implementation.
/// </summary>
public static class SimplexNoise
{
    private static readonly int[] Perm = new int[512];
    private static readonly int[] PermMod12 = new int[512];

    private static readonly float[] Grad3 =
    {
        1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0,
        1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1,
        0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1
    };

    static SimplexNoise()
    {
        // Initialize permutation table
        var p = new int[]
        {
            151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225,
            140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148,
            247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32,
            57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175,
            74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122,
            60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54,
            65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169,
            200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64,
            52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212,
            207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213,
            119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
            129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104,
            218, 246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241,
            81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
            184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93,
            222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180
        };

        for (int i = 0; i < 512; i++)
        {
            Perm[i] = p[i & 255];
            PermMod12[i] = Perm[i] % 12;
        }
    }

    /// <summary>
    /// 2D simplex noise in range [-1, 1].
    /// </summary>
    public static float Noise(float x, float y)
    {
        const float F2 = 0.3660254037844386f;  // (sqrt(3) - 1) / 2
        const float G2 = 0.21132486540518713f; // (3 - sqrt(3)) / 6

        float s = (x + y) * F2;
        int i = FastFloor(x + s);
        int j = FastFloor(y + s);

        float t = (i + j) * G2;
        float X0 = i - t;
        float Y0 = j - t;
        float x0 = x - X0;
        float y0 = y - Y0;

        int i1, j1;
        if (x0 > y0) { i1 = 1; j1 = 0; }
        else { i1 = 0; j1 = 1; }

        float x1 = x0 - i1 + G2;
        float y1 = y0 - j1 + G2;
        float x2 = x0 - 1.0f + 2.0f * G2;
        float y2 = y0 - 1.0f + 2.0f * G2;

        int ii = i & 255;
        int jj = j & 255;
        int gi0 = PermMod12[ii + Perm[jj]];
        int gi1 = PermMod12[ii + i1 + Perm[jj + j1]];
        int gi2 = PermMod12[ii + 1 + Perm[jj + 1]];

        float n0 = Contribution(x0, y0, gi0);
        float n1 = Contribution(x1, y1, gi1);
        float n2 = Contribution(x2, y2, gi2);

        return 70.0f * (n0 + n1 + n2);
    }

    private static float Contribution(float x, float y, int gi)
    {
        float t = 0.5f - x * x - y * y;
        if (t < 0) return 0;
        t *= t;
        return t * t * Dot(gi, x, y);
    }

    private static float Dot(int gi, float x, float y)
    {
        return Grad3[gi * 3] * x + Grad3[gi * 3 + 1] * y;
    }

    private static int FastFloor(float x)
    {
        int xi = (int)x;
        return x < xi ? xi - 1 : xi;
    }
}
```

### Step 2: Add Shake Methods to Camera2D

Add these methods to `Camera2D.cs`:

```csharp
/// <summary>
/// Adds trauma to the camera, causing screen shake.
/// Trauma is clamped to 1.0 maximum.
/// </summary>
/// <param name="amount">Amount of trauma to add (0.0 to 1.0)</param>
public void AddTrauma(float amount)
{
    Trauma = Math.Min(1.0f, Trauma + amount);
}

/// <summary>
/// Updates the screen shake effect.
/// Should be called every frame from the main Update loop.
/// </summary>
/// <param name="deltaTime">Time since last frame in seconds</param>
/// <param name="gameTime">Total elapsed game time for noise sampling</param>
internal void UpdateShake(float deltaTime, float gameTime)
{
    if (Trauma > 0)
    {
        // Decay trauma over time
        Trauma = Math.Max(0, Trauma - TraumaDecay * deltaTime);

        // Shake intensity is trauma squared (exponential falloff)
        // This makes small hits barely shake, big hits shake a lot
        float shake = Trauma * Trauma;

        // Sample noise at different points for X and Y
        // Using game time * frequency gives smooth variation
        float noiseX = SimplexNoise.Noise(gameTime * ShakeFrequency, 0);
        float noiseY = SimplexNoise.Noise(0, gameTime * ShakeFrequency);

        // Calculate shake offset
        ShakeOffset = new Vector2(
            noiseX * MaxShakeOffset * shake,
            noiseY * MaxShakeOffset * shake);

        SetDirty();
    }
    else if (ShakeOffset != Vector2.Zero)
    {
        // Reset shake offset when trauma is gone
        ShakeOffset = Vector2.Zero;
        SetDirty();
    }
}

/// <summary>
/// Resets all shake-related state.
/// </summary>
public void ResetShake()
{
    Trauma = 0;
    ShakeOffset = Vector2.Zero;
    SetDirty();
}
```

### Step 3: Add Trauma Property Setter

Update the Trauma property to have a private setter:

```csharp
// Change from:
public float Trauma { get; private set; }

// To (with backing field for future extensibility):
private float _trauma;
public float Trauma
{
    get => _trauma;
    private set => _trauma = MathHelper.Clamp(value, 0f, 1f);
}
```

### Shake Event Reference

For future use, here are recommended trauma values:

| Event | Trauma Amount | Notes |
|-------|---------------|-------|
| Player hit | 0.3 | Brief but noticeable |
| Normal enemy death | 0.05 | Subtle feedback |
| Elite enemy death | 0.2 | Noticeable impact |
| Boss hit | 0.1 | Per-hit feedback |
| Boss death | 0.6 | Major event |
| Explosion | 0.4 | Area damage |
| Level up | 0.0 | No shake (positive event) |

Usage example (for future integration):
```csharp
// Player takes damage
camera.AddTrauma(0.3f);

// Boss dies
camera.AddTrauma(0.6f);
```

## Verification

1. **Build succeeds**:
   ```bash
   dotnet build
   ```

2. **Simplex noise produces values in [-1, 1]**:
   - `SimplexNoise.Noise(0, 0)` should be close to 0
   - Values should vary smoothly as inputs change

3. **Trauma decays correctly**:
   - Starting with Trauma = 1.0 and TraumaDecay = 1.5
   - After 0.5 seconds, Trauma should be approximately 0.25

4. **Shake offset follows trauma squared**:
   - At Trauma = 1.0, max offset is MaxShakeOffset (8 pixels)
   - At Trauma = 0.5, max offset is 0.25 * 8 = 2 pixels
   - At Trauma = 0.25, max offset is 0.0625 * 8 = 0.5 pixels

5. **Shake resets cleanly**:
   - When Trauma reaches 0, ShakeOffset should reset to Vector2.Zero

## Acceptance Criteria

- [x] `SimplexNoise.cs` created with 2D noise function
- [x] `AddTrauma(float)` adds trauma clamped to 1.0
- [x] `UpdateShake(float, float)` decays trauma and calculates offset
- [x] Shake amount uses `trauma * trauma` (exponential falloff)
- [x] Simplex noise used for smooth displacement
- [x] ShakeOffset updated each frame when Trauma > 0
- [x] ShakeOffset resets to Zero when Trauma reaches 0
- [x] TraumaDecay rate of 1.5 means full shake decays in ~0.67 seconds

## Next Playbook

After this playbook, proceed to `2026-01-18_04-system-integration.md` to integrate the camera with Update loop, RenderSystem, and Game1.
