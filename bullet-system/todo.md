# Bullet System - Todo

## Phase 3.4-3.12: Complete

All bullet system functionality has been implemented including hooks and advanced behaviors.

## Completed

### Phase 3.4 - Bullet Pool & Behaviors
- [x] Implement Bullet class with IPoolable interface
- [x] Implement BulletBehavior enum (Straight, Homing, Spiral, Orbit, Boomerang, Area)
- [x] Implement BulletManager with ObjectPool (500 player + 100 enemy prewarm)
- [x] Add bullet update logic for each behavior type
- [x] Integrate with SpawnBoundsManager for despawn checks
- [x] Integrate with PlayerStats for damage/speed calculations

### Phase 3.5 - Bullet Collision
- [x] Register bullets with SpatialGrid for collision queries
- [x] Implement bullet-enemy collision in BulletManager
- [x] Apply damage via Enemy.TakeDamage() with source weapon tracking
- [x] Handle piercing bullets (pass through enemies with pierce count)
- [x] Despawn non-piercing bullets on hit
- [x] EnemyDamagedEvent published via Enemy.TakeDamage()

### Phase 3.10 - Bullet Trails
- [x] Add trail properties to Bullet class (TrailParticleShape, TrailColor, TrailSpawnInterval, TrailParticleScale, TrailParticleLifetime)
- [x] Add TrailSpawnTimer for interval tracking
- [x] Add UpdateBulletTrail() method to BulletManager
- [x] Integrate ParticleManager dependency for trail particle spawning

### Phase 3.11 - OnHit/OnExpire Hooks
- [x] Add OnHitCallback Action<Bullet, Enemy> to Bullet class
- [x] Add OnExpireCallback Action<Bullet> to Bullet class
- [x] Invoke OnHitCallback in BulletManager.CheckPlayerBulletCollisions()
- [x] Invoke OnExpireCallback in BulletManager.DespawnBullet()

### Phase 3.12 - SnapBack Behavior
- [x] Add SnapBack to BulletBehavior enum
- [x] Add SnapBack properties (SnapBackDistanceTraveled, SnapBackOrigin, SnapBackMaxDistance, IsSnappingBack, SnapBackTurnSpeed)
- [x] Implement UpdateSnapBack() method with smooth steering toward player
- [x] Add InitializeSnapBack() method for setup
- [x] Add SpawnSnapBackBullet() to BulletManager
- [x] Update PreUpdateBullet() to track player position during return phase

## Future Enhancements (Not in current phase)

- [ ] Add sprite-based bullet rendering
- [ ] Add sound effects for bullet spawn/hit
- [ ] Add more advanced behaviors (wave, chain, bounce)

---

## Phase B.16.7: Bullet Config Integration

**Depends On**: B.16.0 (data-system infrastructure) must be complete first
**Track B Task**: B.16.7

### Pending

- [ ] **B.16.7 Data-Driven Bullet Pool Settings** - Consume bullet config from game_config.json
  - **Issue**: Pool sizes and lifetimes are hardcoded in BulletManager.cs and BulletSpawnerAdapter.cs
  - **Fix**: Read bullet settings from `ContentDataManager.GameConfig.Bullets`
  - **Modify Files**:
    - `src/BeetWarriors/Bullets/BulletManager.cs` - Read pool sizes from GameConfig
    - `src/BeetWarriors/Bullets/BulletSpawnerAdapter.cs` - Read lifetimes from GameConfig
  - **Settings to consume**:
    - `playerPoolInitial` (currently 500) - Starting player bullet pool size
    - `playerPoolMax` (currently 1000) - Maximum player bullet pool expansion
    - `enemyPoolInitial` (currently 100) - Starting enemy bullet pool size
    - `enemyPoolMax` (currently 200) - Maximum enemy bullet pool expansion
    - `defaultLifetime` (currently 3f) - Standard projectile lifetime in seconds
    - `homingLifetime` (currently 5f) - Homing projectile lifetime in seconds
  - **Implementation**:
    ```csharp
    // In BulletManager constructor
    public BulletManager()
    {
        var config = ContentDataManager.GameConfig.Bullets;
        _playerBulletPool = new ObjectPool<Bullet>(
            () => new Bullet(),
            config.PlayerPoolInitial,
            config.PlayerPoolMax
        );
        _enemyBulletPool = new ObjectPool<Bullet>(
            () => new Bullet(),
            config.EnemyPoolInitial,
            config.EnemyPoolMax
        );
    }

    // In BulletSpawnerAdapter
    private float GetLifetime(ProjectilePattern pattern)
    {
        var config = ContentDataManager.GameConfig.Bullets;
        return pattern == ProjectilePattern.Homing
            ? config.HomingLifetime
            : config.DefaultLifetime;
    }
    ```
  - **Hot-Reload Limitations**:
    - Pool sizes are set at initialization and cannot be changed at runtime
    - Lifetime changes take effect for newly spawned bullets only
    - Warn in console if pool size changes detected (requires restart)
  - **Verification**: Pool sizes affect memory usage; lifetimes affect bullet behavior
