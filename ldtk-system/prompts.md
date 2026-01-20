# LDtk System - Implementation Prompts

## C.1: Add LDtkMonogame Dependency

### Prompt
Add the LDtkMonogame NuGet package to BeetWarriors.csproj

### Steps
1. Open `src/BeetWarriors/BeetWarriors.csproj`
2. Add `<PackageReference Include="LDtkMonogame" Version="*" />`
3. Run `dotnet restore` to verify package installs
4. Verify no build errors

### Verification
- Project builds successfully
- LDtk namespace is available

---

## C.2: Create LDtkMapData Model

### Prompt
Create the LDtkMapData model class following existing ContentDataManager patterns

### Steps
1. Create `src/BeetWarriors/Data/Models/LDtkMapData.cs`
2. Define LDtkMapData class with properties:
   - World reference
   - CurrentLevel reference
   - Tilesets dictionary
   - Bounds rectangle
3. Add loading method

### Key Code
```csharp
namespace BeetWarriors.Data.Models;

public class LDtkMapData
{
    public LDtk.LDtkWorld World { get; set; }
    public LDtk.LDtkLevel CurrentLevel { get; set; }
    public Dictionary<string, Texture2D> Tilesets { get; } = new();
    public Rectangle Bounds { get; set; }

    public static LDtkMapData Load(string path, ContentManager content) { ... }
}
```

### Verification
- Class compiles
- Can instantiate and access properties

---

## C.3: Create LDtkRenderer Class

### Prompt
Create a custom LDtk renderer that integrates with existing RenderSystem architecture

### Steps
1. Create `src/BeetWarriors/Rendering/LDtkRenderer.cs`
2. Implement constructor taking ContentManager
3. Add LoadLevel method to parse LDtk JSON
4. Add Draw method that:
   - Takes SpriteBatch and Camera2D
   - Draws visible tile layers
   - Uses SamplerState.PointClamp
5. Add camera-based culling for performance

### Key Code
```csharp
namespace BeetWarriors.Rendering;

public class LDtkRenderer
{
    private LDtkMapData _mapData;
    private ContentManager _content;

    public void LoadLevel(string levelPath) { ... }
    public void Draw(SpriteBatch spriteBatch, Camera2D camera) { ... }
}
```

### Verification
- Class compiles
- Can load test LDtk file
- Draw method executes without errors

---

## C.4: Integrate with RenderSystem

### Prompt
Modify RenderSystem to use LDtkRenderer for background rendering

### Steps
1. Open `src/BeetWarriors/Rendering/RenderSystem.cs`
2. Add `private LDtkRenderer _ldtkRenderer` field
3. Add `SetLDtkMap(LDtkMapData map)` method
4. Modify `DrawBackground()` to use LDtkRenderer when available
5. Keep fallback to simple tiled background

### Key Code
```csharp
public void SetLDtkMap(LDtkMapData map)
{
    _ldtkRenderer.SetMap(map);
}

private void DrawBackground()
{
    if (_ldtkRenderer?.HasMap == true)
        _ldtkRenderer.Draw(_spriteBatch, _camera);
    else
        DrawDefaultBackground();
}
```

### Verification
- RenderSystem compiles
- LDtk maps render when loaded
- Fallback works when no map

---

## C.5: Content Pipeline Setup

### Prompt
Configure Content.mgcb and add test LDtk map with Sunnyside tileset

### Steps
1. Create `src/BeetWarriors/Content/Maps/` directory
2. Add Sunnyside tileset PNG to Maps folder
3. Create test LDtk project with basic level
4. Update `Content/Content.mgcb`:
   - Add tileset PNG as Texture2D
   - Add .ldtk file as copy/passthrough

### Content.mgcb Entry
```
#begin Maps/Sunnyside_World_16x16.png
/importer:TextureImporter
/processor:TextureProcessor
/build:Maps/Sunnyside_World_16x16.png

#begin Maps/main.ldtk
/copy:Maps/main.ldtk
```

### Verification
- Content builds successfully
- Files copied to output directory
- Tileset loads as Texture2D

---

## C.6: GameplayScene LDtk Loading

### Prompt
Modify GameplayScene to load and use LDtk map

### Steps
1. Open `src/BeetWarriors/Scenes/GameplayScene.cs`
2. Add LDtkMapData field
3. In Initialize(), load map via LDtkRenderer
4. Pass map to RenderSystem
5. Optionally: extract spawn points from entities layer

### Key Code
```csharp
public override void Initialize()
{
    base.Initialize();

    var mapData = LDtkMapData.Load("Content/Maps/main.ldtk", Content);
    _renderSystem.SetLDtkMap(mapData);
}
```

### Verification
- GameplayScene loads without errors
- LDtk map visible in game
- Camera scrolling works with tilemap
- Performance acceptable
