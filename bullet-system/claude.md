# Bullet System - Claude Context

## Purpose

This document provides context for Claude when working on the bullet system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/bullet-system/design.md` - Design specification

## Implementation Notes

- Use struct-based bullets for cache efficiency
- Prefer fixed-size arrays over Lists for bullet storage
- MonoGame's SpriteBatch handles efficient rendering
- Consider SIMD operations for bulk bullet updates if needed

## Common Tasks

### Adding a New Bullet Type

1. Add behavior enum value
2. Implement update logic in bullet update loop
3. Add spawner support for new type
4. Create test pattern using new type

### Creating a Pattern

1. Define pattern in JSON format
2. Load via pattern loader
3. Attach to enemy/boss spawner
4. Test timing and visual appearance

## Performance Considerations

- Profile with 2000+ bullets before optimizing
- Check for GC allocations with profiler
- Batch draw calls by sprite type
