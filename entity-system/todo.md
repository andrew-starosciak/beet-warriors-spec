# Entity System Todo

## Phase 3.1-3.2: Enemy Base + Enemy Stats

### Completed

- [x] Create EnemyStats class for enemy statistics (HP, damage, speed, XP value) (2026-01-18)
- [x] Create Enemy base class with pooling support (extends Entity) (2026-01-18)
- [x] Create EnemyType enum and EnemyDefinition for enemy configurations (2026-01-18)
- [x] Implement basic AI behavior (move toward player) (2026-01-18)
- [x] Integrate collision detection (damage on contact) (2026-01-18)
- [x] Implement death handling with EnemyKilledEvent publishing (2026-01-18)
- [x] Update EntityManager with enemy pool integration (2026-01-18)

## Phase 1.2: Player Only (Complete)

### Completed

- [x] Create Entity base class with Position, Velocity, IsActive, HitboxRadius (2026-01-17)
- [x] Create Player class with HP, MoveSpeed, and movement processing (2026-01-17)
- [x] Create EntityManager to hold player reference (2026-01-17)
- [x] Integrate player movement with InputSystem in Game1 (2026-01-17)
- [x] Constrain player to playfield bounds (2026-01-17)

## Phase 5.14-5.18: Specialist Enemy Types (Complete)

These 5 new enemy types add spatial pressure and counter specific player strategies.

### Completed (2026-01-19)

- [x] **5.14 Splitter** - On death, spawns 2 smaller versions (50% HP, 75% size, 120% speed)
  - Files: EnemyType.cs, EnemyDefinition.cs, EnemyBehaviors.cs, Enemy.cs (death handling)
  - Behavior: ChasePlayer, but death triggers SplitterDeathEvent for EntityManager
  - Countered by: Chain damage (Nuclear stacks), Room containment

- [x] **5.15 Summoner** - Spawns swarmers every 4s, prioritize killing
  - Files: EnemyType.cs, EnemyDefinition.cs, EnemyBehaviors.cs
  - Behavior: Keeps distance (200-350px), summons 2-3 swarmers via SummonerSpawnEvent
  - Countered by: Priority targeting, rush down

- [x] **5.16 Phaser** - Teleports past zones/lanes to reach player
  - Files: EnemyType.cs, EnemyDefinition.cs, EnemyBehaviors.cs
  - Behavior: Walks normally, teleports 150px toward player every 3s, fires PhaserTeleportEvent
  - Countered by: Observation Haki predict, wide AOE, burst damage

- [x] **5.17 Exploder** - Suicide bomber, AOE damage on death
  - Files: EnemyType.cs, EnemyDefinition.cs, EnemyBehaviors.cs, Enemy.cs (death handling)
  - Behavior: Fast chase (200 speed), fires ExploderDeathEvent on death (30 damage, 80px radius)
  - Countered by: Paw knockback, range discipline, killing at distance

- [x] **5.18 Shield Bearer** - Front-facing shield blocks damage, protects allies behind
  - Files: EnemyType.cs, EnemyDefinition.cs, EnemyBehaviors.cs, Enemy.cs (TakeDamage)
  - Behavior: Slow chase, shield blocks 100% frontal damage (120° arc), must flank or pierce
  - Countered by: Dark pull (reposition), Armament pierce, flanking

### Spawn Table Integration (Complete)

- [x] Add Splitter to Mid/Late game tables (splits create exponential threat)
- [x] Add Summoner to Late game tables (infinite add punishment)
- [x] Add Phaser to Mid/Late game tables (bypasses zone control)
- [x] Add Exploder to Mid/Late game tables with Shield Bearer formations
- [x] Add Shield Bearer to Late/Death mode (protects other enemies)

## Game Feel Fixes (2026-01-19)

Two critical game feel issues affecting player experience:

### Pending

- [ ] **GF.1 Sprite-Hitbox Alignment** - Fix sprite offset from collision hitbox
  - **Issue**: Sprites draw from top-left corner while collision circles are centered on Position
  - **Fix**: Add `sprite.Origin = sprite.OriginCenter` or equivalent centering in AnimationFactory.CreateSprite
  - **Files**: `src/BeetWarriors/Animation/AnimationFactory.cs`
  - **Impact**: All animated entities (player, enemies) will render centered on their hitbox position
  - **Verification**: Sprite visual center aligns with collision hitbox center

- [ ] **GF.2 Data-Driven Movement Settings** - Consume player config from game_config.json
  - **Depends On**: B.16.0 (data-system infrastructure) must be complete first
  - **Track B Task**: B.16.1
  - **Issue**: Movement constants are hardcoded in Player.cs, requiring recompilation to tune
  - **Fix**: Read player settings from `ContentDataManager.GameConfig.Player`
  - **Modify Files**:
    - `src/BeetWarriors/Entities/Player.cs` - Read from GameConfig instead of hardcoded values
  - **Settings to consume**:
    - `baseMoveSpeed` (currently 450f)
    - `facingLerpSpeed` (currently 15f)
    - `invincibilityDuration` (currently 1.0f)
    - `hitboxRadius` (currently 16f)
  - **Implementation**:
    ```csharp
    // In Player constructor or Initialize
    var config = ContentDataManager.GameConfig.Player;
    MoveSpeed = config.BaseMoveSpeed;
    _facingLerpSpeed = config.FacingLerpSpeed;
    _invincibilityDuration = config.InvincibilityDuration;
    HitboxRadius = config.HitboxRadius;
    ```
  - **Hot-Reload Support**:
    - Subscribe to `ContentDataManager.OnDataReloaded`
    - On "game_config" reload, re-read player settings
  - **Verification**: Changes to game_config.json player section immediately affect gameplay (DEBUG builds)

- [ ] **GF.3 Smooth Player Movement** - Implement acceleration/deceleration physics
  - **Issue**: Movement feels blocky with instant velocity changes
  - **Fix**: Replace direct velocity assignment with acceleration-based movement
  - **Files**: `src/BeetWarriors/Entities/Player.cs`
  - **Changes**:
    - Add `_currentVelocity` field for smooth velocity tracking
    - Load movement settings from ContentDataManager
    - Replace `Velocity = movement * MoveSpeed` with acceleration logic
    - Implement deceleration when no input
  - **Physics Model**:
    ```csharp
    // When moving: accelerate toward target velocity
    targetVelocity = inputDirection * maxSpeed;
    _currentVelocity = MoveToward(_currentVelocity, targetVelocity, acceleration * deltaTime);

    // When stopped: decelerate to zero
    _currentVelocity = MoveToward(_currentVelocity, Vector2.Zero, deceleration * deltaTime);
    ```
  - **Tuning Values** (from game-settings.json):
    - Acceleration: 2500 px/sec^2 (snappy response)
    - Deceleration: 1800 px/sec^2 (slight slide for feel)
    - Base Speed: 350 px/sec (slightly reduced from 450 for better control)
  - **Verification**: Movement feels responsive but smooth, no instant direction changes

### Dependencies

- GF.2 must be completed before GF.3 (settings must exist before player loads them)
- GF.1 is independent and can be done in parallel

## Deferred to Later Phases

- Pickup entities (Phase 4.1) - DONE
- Drop tables (Phase 5.13) - DONE
