# Menu System - Roadmap Integration Recommendation

## Executive Summary

The Mystic Seeds menu system specification introduces significant new progression mechanics (Harvest currency, Gardens, Farmhands, Instincts, Seed Mastery) alongside UI/theming updates. This analysis recommends integrating it as **Phase 10: Mystic Seeds Menu System** between Phase 9 (Arena System) and Phase 9.5 (Meta Expansion).

## Current Roadmap Context

### Completed Phases (122/174 tasks, 70%)
- Phase 0-8: Core engine through Polish - COMPLETE
- Phase 9.0: Game Mode Foundation (6/6) - COMPLETE

### Pending Phases
- Phase 9A-D: Arena System infrastructure (21 tasks)
- Phase 9.25: Aimed Combat (4 tasks, optional)
- Phase 9.75: Mystic Seed Powers (21 tasks)
- Phase 9.5: Meta Expansion (10 tasks)

### Overlap Analysis

The new menu system **supersedes Phase 9.5 (Meta Expansion)**:

| Phase 9.5 Task | Menu System Coverage |
|----------------|---------------------|
| Bounty currency | Harvest currency (enhanced) |
| Bounty milestones | Harvest tiers with unlocks |
| Seed Mastery tracking | SeedMasteryData with Growth Stages |
| Mastery bonuses | Starting weapon levels, Full Bloom |
| Crew member definitions | Farmhand definitions (expanded) |
| Crew synergies | Farmhand synergies |
| Garden/Sea progression | Garden difficulty system |
| Bounty display | Harvest bar component |
| Crew selection | Farmhands select scene |
| Mastery viewer | Greenhouse seed growth panel |

**Recommendation:** Replace Phase 9.5 with the new menu system spec, which provides the same functionality with enhanced scope.

## Recommended Phase Structure

### Phase 10: Mystic Seeds Menu System

Insert after Phase 9 (Arena System), before Phase 9.75 (Mystic Seed Powers).

**Rationale:**
1. Arena System (Phase 9) provides map variety - independent of menu theming
2. Menu system needs to be in place before Mystic Seed Powers (9.75) to properly present trails/instincts
3. Replaces and expands upon Meta Expansion (9.5)

### Phase 10 Task Breakdown

#### Phase 10A: Core Data Models (6 tasks)

| Order | Task | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10A.1 | HarvestProgressionState | meta-system | [ ] Pending | None |
| 10A.2 | GardenDefinition | meta-system | [ ] Pending | None |
| 10A.3 | FarmhandDefinition | meta-system | [ ] Pending | None |
| 10A.4 | SeedMasteryData | meta-system | [ ] Pending | None |
| 10A.5 | InstinctDefinition | meta-system | [ ] Pending | None |
| 10A.6 | Extended CharacterDefinitions (11 seeds) | character-system | [ ] Pending | 10A.4 |

#### Phase 10B: Meta System Extensions (4 tasks)

| Order | Task | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10B.1 | MetaManager Harvest methods | meta-system | [ ] Pending | 10A.1 |
| 10B.2 | Seed Mastery tracking | meta-system | [ ] Pending | 10A.4 |
| 10B.3 | Farmhand selection system | meta-system | [ ] Pending | 10A.3 |
| 10B.4 | Garden unlock system | meta-system | [ ] Pending | 10A.2 |

#### Phase 10C: Menu Scenes (7 tasks)

| Order | Task | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10C.1 | Main Menu retheme | ui-system | [ ] Pending | 10B.1 |
| 10C.2 | HarvestBar component | ui-system | [ ] Pending | 10A.1 |
| 10C.3 | GreenhouseScene | ui-system | [ ] Pending | 10B.1, 10B.2 |
| 10C.4 | SeedSelectScene | ui-system | [ ] Pending | 10A.6 |
| 10C.5 | GardenSelectScene | ui-system | [ ] Pending | 10B.4 |
| 10C.6 | FarmhandsSelectScene | ui-system | [ ] Pending | 10B.3 |
| 10C.7 | PreRunSummaryScene | ui-system | [ ] Pending | 10C.4, 10C.5, 10C.6 |

#### Phase 10D: Gameplay Integration (4 tasks)

| Order | Task | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10D.1 | WaveManager garden multipliers | wave-system | [ ] Pending | 10A.2 |
| 10D.2 | Farmhand bonuses application | passive-system | [ ] Pending | 10A.3 |
| 10D.3 | Harvest earning at run end | meta-system | [ ] Pending | 10B.1 |
| 10D.4 | Instinct effects application | stats-system | [ ] Pending | 10A.5 |

#### Phase 10E: Save System Extension (2 tasks)

| Order | Task | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10E.1 | HarvestProgressionState persistence | save | [ ] Pending | 10A.1 |
| 10E.2 | Data migration for existing saves | save | [ ] Pending | 10E.1 |

#### Phase 10F: Polish & Validation (4 tasks)

| Order | Task | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10F.1 | Scene flow testing | ui-system | [ ] Pending | 10C.7 |
| 10F.2 | Progression balance testing | system-designer | [ ] Pending | 10D.3 |
| 10F.3 | Visual polish | ui-system | [ ] Pending | 10F.1 |
| 10F.4 | Debug commands | console | [ ] Pending | 10B.1 |

**Total: 27 tasks**

## Updated Roadmap Order

```
Phase 0-8: Complete ✓
    │
    ▼
Phase 9: Arena System (27 tasks)
    │
    ▼
Phase 10: Mystic Seeds Menu System (27 tasks) ◀── NEW
    │
    ▼
Phase 9.75: Mystic Seed Powers (21 tasks)
    │ (Note: Trails and abilities now properly themed)
    ▼
Phase 9.25: Aimed Combat (4 tasks, optional)
    │
    ▼
[Future content phases...]
```

**Remove:** Phase 9.5 (Meta Expansion) - superseded by Phase 10

## Updated Progress Tracking

After integration:

```markdown
- [x] Phase 0: Engine Foundation (8/8)
- [x] Phase 1: Foundation (5/5)
- [x] Phase 2: Core Stats & UI (6/6)
- [x] Phase 3: Combat Core (12/12)
- [x] Phase 4: Progression Loop (17/17)
- [x] Phase 5: Wave & Enemies (29/29)
- [x] Phase 6: Evolution System (8/8)
- [x] Phase 6.5: Zone & Ability Systems (7/7)
- [x] Phase 7: Characters & Meta (13/13)
- [x] Phase 8: Polish (11/11)
- [ ] Phase 9: Arena System (6/27) **CURRENT**
- [ ] Phase 10: Mystic Seeds Menu System (0/27) **NEW**
- [ ] Phase 9.75: Mystic Seed Powers (0/21)
- [ ] Phase 9.25: Aimed Combat (0/4) *Optional*

**Total:** 122/191 tasks complete (64%) + 4 optional
```

## Dependency Graph Update

```
Phase 9 (Arena System)
    │
    ├──► Map dimensions, sector spawning
    │
    ▼
Phase 10 (Mystic Seeds Menu) ◀── NEW
    │
    ├──► Harvest currency (drives unlock gates)
    ├──► Garden difficulty (affects gameplay)
    ├──► Farmhand bonuses (affects stats)
    ├──► Seed mastery (starting levels)
    ├──► 11 character definitions
    │
    ▼
Phase 9.75 (Mystic Seed Powers)
    │
    ├──► Trail passives can be assigned to seeds
    ├──► Instincts (Pest Sense, Bark Skin) already defined
    ├──► Zone abilities tied to character elements
    │
    ▼
Full Game Loop
```

## Implementation Sequence Rationale

### Why after Phase 9 (Arena)?
- Arena provides gameplay variety independent of menu presentation
- Menu system can reference arenas in future (arena-specific unlocks)
- Clean separation of map content vs. meta UI

### Why before Phase 9.75 (Mystic Seed Powers)?
- Instinct definitions created in Phase 10 are used in 9.75
- Trail passives tied to specific seed elements
- Zone abilities need character associations established

### Why replace Phase 9.5?
- Complete overlap in goals (Bounty, Mastery, Crew)
- Phase 10 provides more comprehensive implementation
- Avoids duplicate work

## Agent Assignments

| Task Group | Primary Agent | Supporting Agents |
|------------|---------------|-------------------|
| Data Models (10A) | meta-system | character-system |
| Meta Extensions (10B) | meta-system | - |
| Menu Scenes (10C) | ui-system | rendering |
| Gameplay Integration (10D) | wave-system, stats-system | meta-system |
| Save System (10E) | save | meta-system |
| Polish (10F) | ui-system, system-designer | console |

## Estimated Timeline

Assuming 3-5 tasks per session:

| Week | Phase | Tasks | Focus |
|------|-------|-------|-------|
| 1 | 10A | 6 | Data models and character expansion |
| 2 | 10B | 4 | Meta system extensions |
| 3-4 | 10C | 7 | Menu scene implementation |
| 5 | 10D | 4 | Gameplay integration |
| 6 | 10E-F | 6 | Save system and polish |

**Estimated Duration:** 4-6 weeks

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Scope creep from 11 characters | Medium | Start with 4-6, expand later |
| Balancing Harvest progression | Low | Tunable via JSON config |
| Save migration complexity | Medium | Robust fallbacks, versioned format |
| UI scene proliferation | Low | Shared components, DRY |

## Conclusion

Integrating the Mystic Seeds menu system as Phase 10 provides:

1. **Cohesive theme** - Unified botanical narrative
2. **Enhanced meta-progression** - Harvest + Gardens + Farmhands + Mastery
3. **Clean roadmap** - Replaces and expands Phase 9.5
4. **Future-ready** - Sets up Phase 9.75 trail/ability integration
5. **Manageable scope** - 27 well-defined tasks

**Recommendation:** Approve Phase 10 integration and deprecate Phase 9.5.
