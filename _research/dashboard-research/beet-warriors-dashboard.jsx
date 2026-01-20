import React, { useState, useCallback, useMemo } from 'react';
import { Search, Plus, Trash2, Save, RotateCcw, Download, Upload, AlertTriangle, CheckCircle, ChevronDown, ChevronRight, Swords, Shield, Bug, Copy, Eye } from 'lucide-react';

// Sample data matching the schema design
const initialWeapons = [
  {
    id: "seed_shooter",
    name: "Seed Shooter",
    description: "Fires seeds in a straight line",
    icon: "icons/weapons/seed_shooter",
    rarity: "common",
    maxLevel: 8,
    isEvolved: false,
    baseStats: { damage: 10, cooldown: 1.0, projectileSpeed: 300, projectileCount: 1, area: 1.0, piercing: 0, knockback: 0.5 },
    levelScaling: [
      { level: 2, changes: { damage: "+5" }, description: "+5 Damage" },
      { level: 3, changes: { projectileCount: "+1" }, description: "+1 Projectile" },
      { level: 4, changes: { damage: "+10" }, description: "+10 Damage" },
      { level: 5, changes: { cooldown: "-0.1" }, description: "-0.1s Cooldown" },
      { level: 6, changes: { projectileCount: "+1" }, description: "+1 Projectile" },
      { level: 7, changes: { damage: "+15", piercing: "+1" }, description: "+15 Damage, +1 Pierce" },
      { level: 8, changes: { damage: "+20", area: "+0.2" }, description: "+20 Damage, +20% Area" }
    ],
    behavior: { type: "directional", targetingMode: "nearest", firePattern: "burst", spread: 0 },
    evolution: { catalystPassiveId: "fertilizer", evolvedWeaponId: "mega_seed_cannon", unlocksAbilityId: "seed_storm" }
  },
  {
    id: "mega_seed_cannon",
    name: "Mega Seed Cannon",
    description: "Evolved form - massive seeds that explode on impact",
    icon: "icons/weapons/mega_seed_cannon",
    rarity: "evolved",
    maxLevel: 1,
    isEvolved: true,
    baseWeaponId: "seed_shooter",
    baseStats: { damage: 80, cooldown: 0.6, projectileSpeed: 400, projectileCount: 5, area: 1.5, piercing: 3, knockback: 2.0 },
    levelScaling: [],
    behavior: { type: "directional", targetingMode: "nearest", firePattern: "spread", spread: 30 },
    evolution: null
  },
  {
    id: "root_whip",
    name: "Root Whip",
    description: "Lashes enemies in an arc around the player",
    icon: "icons/weapons/root_whip",
    rarity: "common",
    maxLevel: 8,
    isEvolved: false,
    baseStats: { damage: 15, cooldown: 1.5, projectileSpeed: 0, projectileCount: 1, area: 1.2, piercing: 99, knockback: 1.0 },
    levelScaling: [
      { level: 2, changes: { damage: "+5" }, description: "+5 Damage" },
      { level: 3, changes: { area: "+0.1" }, description: "+10% Area" },
      { level: 4, changes: { damage: "+10" }, description: "+10 Damage" },
      { level: 5, changes: { projectileCount: "+1" }, description: "+1 Whip" },
      { level: 6, changes: { cooldown: "-0.2" }, description: "-0.2s Cooldown" },
      { level: 7, changes: { damage: "+15" }, description: "+15 Damage" },
      { level: 8, changes: { area: "+0.3", damage: "+20" }, description: "+30% Area, +20 Damage" }
    ],
    behavior: { type: "arc", targetingMode: "nearest", firePattern: "sweep", spread: 120 },
    evolution: { catalystPassiveId: "thorny_skin", evolvedWeaponId: "vine_lash", unlocksAbilityId: "root_prison" }
  }
];

const initialPassives = [
  {
    id: "fertilizer",
    name: "Fertilizer",
    description: "Increases damage dealt",
    icon: "icons/passives/fertilizer",
    rarity: "common",
    maxLevel: 5,
    isCatalyst: true,
    catalystFor: ["seed_shooter"],
    baseStats: { might: 0.10 },
    levelScaling: [
      { level: 2, changes: { might: "+0.05" }, description: "+5% Might" },
      { level: 3, changes: { might: "+0.05" }, description: "+5% Might" },
      { level: 4, changes: { might: "+0.10" }, description: "+10% Might" },
      { level: 5, changes: { might: "+0.10" }, description: "+10% Might" }
    ],
    specialEffect: null,
    tags: ["damage", "offensive"]
  },
  {
    id: "thorny_skin",
    name: "Thorny Skin",
    description: "Deals damage to enemies that touch you",
    icon: "icons/passives/thorny_skin",
    rarity: "uncommon",
    maxLevel: 5,
    isCatalyst: true,
    catalystFor: ["root_whip"],
    baseStats: { armor: 1 },
    levelScaling: [
      { level: 2, changes: { armor: "+1" }, description: "+1 Armor" },
      { level: 3, changes: { armor: "+1" }, description: "+1 Armor, +5 Thorn Damage" },
      { level: 4, changes: { armor: "+2" }, description: "+2 Armor" },
      { level: 5, changes: { armor: "+2" }, description: "+2 Armor, +10 Thorn Damage" }
    ],
    specialEffect: { type: "contactDamage", damage: 10, cooldown: 0.5, radius: 32 },
    tags: ["defense", "retaliation"]
  },
  {
    id: "runner_roots",
    name: "Runner Roots",
    description: "Increases movement speed",
    icon: "icons/passives/runner_roots",
    rarity: "common",
    maxLevel: 5,
    isCatalyst: false,
    catalystFor: [],
    baseStats: { moveSpeed: 0.10 },
    levelScaling: [
      { level: 2, changes: { moveSpeed: "+0.05" }, description: "+5% Move Speed" },
      { level: 3, changes: { moveSpeed: "+0.05" }, description: "+5% Move Speed" },
      { level: 4, changes: { moveSpeed: "+0.10" }, description: "+10% Move Speed" },
      { level: 5, changes: { moveSpeed: "+0.10" }, description: "+10% Move Speed" }
    ],
    specialEffect: { type: "onMove", trigger: "distanceTraveled", threshold: 100 },
    tags: ["mobility", "utility"]
  }
];

const initialEnemies = [
  {
    id: "swarmer",
    name: "Aphid Swarmer",
    description: "Fast but fragile",
    sprite: "enemies/swarmer",
    category: "swarmer",
    baseStats: { maxHp: 5, damage: 5, moveSpeed: 120, xpValue: 1, goldValue: 0 },
    scaling: { hpPerMinute: 0.5, damagePerMinute: 0.2 },
    behavior: { type: "chase", aggroRange: 1000, attackRange: 16, attackCooldown: 1.0 },
    spawning: { minMinute: 0, maxMinute: 30, baseWeight: 100, groupSizeMin: 3, groupSizeMax: 8 },
    drops: { xpOrbSize: "small", healthDropChance: 0.01, goldDropChance: 0.05 },
    elite: null
  },
  {
    id: "tank",
    name: "Beetle Tank",
    description: "Slow but heavily armored",
    sprite: "enemies/tank",
    category: "tank",
    baseStats: { maxHp: 100, damage: 15, moveSpeed: 40, armor: 5, xpValue: 10, goldValue: 2 },
    scaling: { hpPerMinute: 5, damagePerMinute: 0.5, armorPerMinute: 0.2 },
    behavior: { type: "chase", aggroRange: 800, attackRange: 24, attackCooldown: 2.0 },
    spawning: { minMinute: 5, maxMinute: 30, baseWeight: 20, groupSizeMin: 1, groupSizeMax: 2 },
    drops: { xpOrbSize: "large", healthDropChance: 0.1, goldDropChance: 0.2 },
    elite: null
  },
  {
    id: "ranged",
    name: "Spitter Bug",
    description: "Keeps distance and shoots projectiles",
    sprite: "enemies/ranged",
    category: "ranged",
    baseStats: { maxHp: 15, damage: 8, moveSpeed: 60, xpValue: 3, goldValue: 1 },
    scaling: { hpPerMinute: 1, damagePerMinute: 0.3 },
    behavior: { type: "ranged", aggroRange: 600, attackRange: 300, attackCooldown: 2.5, preferredDistance: 250 },
    spawning: { minMinute: 3, maxMinute: 30, baseWeight: 30, groupSizeMin: 1, groupSizeMax: 3 },
    drops: { xpOrbSize: "medium", healthDropChance: 0.05, goldDropChance: 0.1 },
    elite: null
  },
  {
    id: "elite_swarmer",
    name: "Elite Aphid",
    description: "Enhanced swarmer with aura",
    sprite: "enemies/elite_swarmer",
    category: "elite",
    baseEnemyId: "swarmer",
    baseStats: { maxHp: 50, damage: 15, moveSpeed: 100, xpValue: 25, goldValue: 10 },
    scaling: { hpPerMinute: 3, damagePerMinute: 0.5 },
    behavior: { type: "chase", aggroRange: 1000, attackRange: 20, attackCooldown: 0.8 },
    spawning: { minMinute: 7, maxMinute: 30, baseWeight: 5, groupSizeMin: 1, groupSizeMax: 1 },
    drops: { xpOrbSize: "large", healthDropChance: 0.25, goldDropChance: 0.5, chestDropChance: 0.1 },
    elite: { isElite: true, auraType: "speedBuff", auraRadius: 150, glowColor: "#FFD700", sizeMultiplier: 1.5 }
  }
];

const rarityColors = {
  common: 'bg-gray-600',
  uncommon: 'bg-green-600',
  rare: 'bg-blue-600',
  epic: 'bg-purple-600',
  legendary: 'bg-orange-500',
  evolved: 'bg-yellow-500'
};

const categoryColors = {
  swarmer: 'bg-red-500',
  tank: 'bg-gray-500',
  ranged: 'bg-blue-500',
  charger: 'bg-orange-500',
  elite: 'bg-yellow-500',
  boss: 'bg-purple-600'
};

// Stat editor component
const StatEditor = ({ stats, onChange, statDefs }) => (
  <div className="grid grid-cols-2 gap-2">
    {Object.entries(stats).map(([key, value]) => (
      <div key={key} className="flex items-center gap-2">
        <label className="text-xs text-gray-400 w-24 capitalize">{key.replace(/([A-Z])/g, ' $1')}</label>
        <input
          type="number"
          step={typeof value === 'number' && value % 1 !== 0 ? 0.1 : 1}
          value={value}
          onChange={(e) => onChange({ ...stats, [key]: parseFloat(e.target.value) || 0 })}
          className="flex-1 bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
        />
      </div>
    ))}
  </div>
);

// Level scaling editor
const LevelScalingEditor = ({ scaling, maxLevel, onChange }) => {
  const addLevel = () => {
    const nextLevel = scaling.length + 2;
    if (nextLevel <= maxLevel) {
      onChange([...scaling, { level: nextLevel, changes: {}, description: "" }]);
    }
  };

  const updateLevel = (index, field, value) => {
    const updated = [...scaling];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const removeLevel = (index) => {
    onChange(scaling.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      {scaling.map((level, index) => (
        <div key={index} className="flex items-center gap-2 bg-gray-700 rounded p-2">
          <span className="text-xs text-gray-400 w-8">Lv{level.level}</span>
          <input
            type="text"
            value={level.description}
            onChange={(e) => updateLevel(index, 'description', e.target.value)}
            placeholder="Description"
            className="flex-1 bg-gray-600 border border-gray-500 rounded px-2 py-1 text-sm"
          />
          <button onClick={() => removeLevel(index)} className="text-red-400 hover:text-red-300">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      {scaling.length < maxLevel - 1 && (
        <button onClick={addLevel} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
          <Plus size={12} /> Add Level {scaling.length + 2}
        </button>
      )}
    </div>
  );
};

// Weapon Editor Panel
const WeaponEditor = ({ weapon, passives, weapons, onChange, onDelete }) => {
  if (!weapon) return <div className="flex-1 flex items-center justify-center text-gray-500">Select a weapon to edit</div>;

  const update = (field, value) => onChange({ ...weapon, [field]: value });
  const updateNested = (parent, field, value) => onChange({ 
    ...weapon, 
    [parent]: { ...weapon[parent], [field]: value } 
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Swords size={20} className="text-orange-400" />
          {weapon.name}
          {weapon.isEvolved && <span className="text-xs bg-yellow-500 text-black px-2 py-0.5 rounded">EVOLVED</span>}
        </h2>
        <button onClick={onDelete} className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1">
          <Trash2 size={14} /> Delete
        </button>
      </div>

      {/* Basic Info */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Basic Info</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400">ID</label>
            <input
              type="text"
              value={weapon.id}
              onChange={(e) => update('id', e.target.value.toLowerCase().replace(/\s/g, '_'))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400">Name</label>
            <input
              type="text"
              value={weapon.name}
              onChange={(e) => update('name', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-400">Description</label>
          <textarea
            value={weapon.description}
            onChange={(e) => update('description', e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm h-16 resize-none"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-gray-400">Rarity</label>
            <select
              value={weapon.rarity}
              onChange={(e) => update('rarity', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            >
              {Object.keys(rarityColors).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400">Max Level</label>
            <input
              type="number"
              min={1}
              max={10}
              value={weapon.maxLevel}
              onChange={(e) => update('maxLevel', parseInt(e.target.value) || 1)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={weapon.isEvolved}
                onChange={(e) => update('isEvolved', e.target.checked)}
                className="rounded"
              />
              Is Evolved
            </label>
          </div>
        </div>
      </div>

      {/* Base Stats */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Base Stats</h3>
        <StatEditor stats={weapon.baseStats} onChange={(s) => update('baseStats', s)} />
      </div>

      {/* Level Scaling */}
      {!weapon.isEvolved && (
        <div className="bg-gray-800 rounded-lg p-3 space-y-3">
          <h3 className="text-sm font-medium text-gray-300">Level Scaling</h3>
          <LevelScalingEditor 
            scaling={weapon.levelScaling} 
            maxLevel={weapon.maxLevel}
            onChange={(s) => update('levelScaling', s)} 
          />
        </div>
      )}

      {/* Behavior */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Behavior</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400">Type</label>
            <select
              value={weapon.behavior.type}
              onChange={(e) => updateNested('behavior', 'type', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            >
              <option value="directional">Directional</option>
              <option value="arc">Arc</option>
              <option value="orbital">Orbital</option>
              <option value="aura">Aura</option>
              <option value="homing">Homing</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400">Fire Pattern</label>
            <select
              value={weapon.behavior.firePattern}
              onChange={(e) => updateNested('behavior', 'firePattern', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            >
              <option value="burst">Burst</option>
              <option value="spread">Spread</option>
              <option value="sweep">Sweep</option>
              <option value="radial">Radial</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400">Targeting</label>
            <select
              value={weapon.behavior.targetingMode}
              onChange={(e) => updateNested('behavior', 'targetingMode', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            >
              <option value="nearest">Nearest</option>
              <option value="random">Random</option>
              <option value="highest_hp">Highest HP</option>
              <option value="lowest_hp">Lowest HP</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400">Spread (°)</label>
            <input
              type="number"
              value={weapon.behavior.spread}
              onChange={(e) => updateNested('behavior', 'spread', parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Evolution */}
      {!weapon.isEvolved && (
        <div className="bg-gray-800 rounded-lg p-3 space-y-3">
          <h3 className="text-sm font-medium text-gray-300">Evolution</h3>
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="text-xs text-gray-400">Catalyst Passive</label>
              <select
                value={weapon.evolution?.catalystPassiveId || ''}
                onChange={(e) => update('evolution', { 
                  ...weapon.evolution, 
                  catalystPassiveId: e.target.value || null 
                })}
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
              >
                <option value="">None</option>
                {passives.filter(p => p.isCatalyst).map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Evolves Into</label>
              <select
                value={weapon.evolution?.evolvedWeaponId || ''}
                onChange={(e) => update('evolution', { 
                  ...weapon.evolution, 
                  evolvedWeaponId: e.target.value || null 
                })}
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
              >
                <option value="">None</option>
                {weapons.filter(w => w.isEvolved).map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Passive Editor Panel
const PassiveEditor = ({ passive, weapons, onChange, onDelete }) => {
  if (!passive) return <div className="flex-1 flex items-center justify-center text-gray-500">Select a passive to edit</div>;

  const update = (field, value) => onChange({ ...passive, [field]: value });

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Shield size={20} className="text-blue-400" />
          {passive.name}
          {passive.isCatalyst && <span className="text-xs bg-purple-500 text-white px-2 py-0.5 rounded">CATALYST</span>}
        </h2>
        <button onClick={onDelete} className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1">
          <Trash2 size={14} /> Delete
        </button>
      </div>

      {/* Basic Info */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Basic Info</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400">ID</label>
            <input
              type="text"
              value={passive.id}
              onChange={(e) => update('id', e.target.value.toLowerCase().replace(/\s/g, '_'))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400">Name</label>
            <input
              type="text"
              value={passive.name}
              onChange={(e) => update('name', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-400">Description</label>
          <textarea
            value={passive.description}
            onChange={(e) => update('description', e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm h-16 resize-none"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-gray-400">Rarity</label>
            <select
              value={passive.rarity}
              onChange={(e) => update('rarity', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            >
              {Object.keys(rarityColors).filter(r => r !== 'evolved').map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400">Max Level</label>
            <input
              type="number"
              min={1}
              max={10}
              value={passive.maxLevel}
              onChange={(e) => update('maxLevel', parseInt(e.target.value) || 1)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={passive.isCatalyst}
                onChange={(e) => update('isCatalyst', e.target.checked)}
                className="rounded"
              />
              Is Catalyst
            </label>
          </div>
        </div>
      </div>

      {/* Catalyst For */}
      {passive.isCatalyst && (
        <div className="bg-gray-800 rounded-lg p-3 space-y-3">
          <h3 className="text-sm font-medium text-gray-300">Catalyst For Weapons</h3>
          <div className="flex flex-wrap gap-2">
            {weapons.filter(w => !w.isEvolved).map(w => (
              <label key={w.id} className="flex items-center gap-1 text-sm bg-gray-700 px-2 py-1 rounded">
                <input
                  type="checkbox"
                  checked={passive.catalystFor.includes(w.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      update('catalystFor', [...passive.catalystFor, w.id]);
                    } else {
                      update('catalystFor', passive.catalystFor.filter(id => id !== w.id));
                    }
                  }}
                  className="rounded"
                />
                {w.name}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Base Stats */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Base Stats</h3>
        <StatEditor stats={passive.baseStats} onChange={(s) => update('baseStats', s)} />
      </div>

      {/* Level Scaling */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Level Scaling</h3>
        <LevelScalingEditor 
          scaling={passive.levelScaling} 
          maxLevel={passive.maxLevel}
          onChange={(s) => update('levelScaling', s)} 
        />
      </div>

      {/* Tags */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Tags</h3>
        <div className="flex flex-wrap gap-2">
          {['damage', 'defense', 'mobility', 'utility', 'offensive', 'retaliation'].map(tag => (
            <label key={tag} className="flex items-center gap-1 text-sm bg-gray-700 px-2 py-1 rounded">
              <input
                type="checkbox"
                checked={passive.tags.includes(tag)}
                onChange={(e) => {
                  if (e.target.checked) {
                    update('tags', [...passive.tags, tag]);
                  } else {
                    update('tags', passive.tags.filter(t => t !== tag));
                  }
                }}
                className="rounded"
              />
              {tag}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

// Enemy Editor Panel
const EnemyEditor = ({ enemy, enemies, onChange, onDelete }) => {
  if (!enemy) return <div className="flex-1 flex items-center justify-center text-gray-500">Select an enemy to edit</div>;

  const update = (field, value) => onChange({ ...enemy, [field]: value });
  const updateNested = (parent, field, value) => onChange({ 
    ...enemy, 
    [parent]: { ...enemy[parent], [field]: value } 
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Bug size={20} className="text-red-400" />
          {enemy.name}
          {enemy.elite?.isElite && <span className="text-xs bg-yellow-500 text-black px-2 py-0.5 rounded">ELITE</span>}
        </h2>
        <button onClick={onDelete} className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1">
          <Trash2 size={14} /> Delete
        </button>
      </div>

      {/* Basic Info */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Basic Info</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400">ID</label>
            <input
              type="text"
              value={enemy.id}
              onChange={(e) => update('id', e.target.value.toLowerCase().replace(/\s/g, '_'))}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400">Name</label>
            <input
              type="text"
              value={enemy.name}
              onChange={(e) => update('name', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-400">Description</label>
          <textarea
            value={enemy.description}
            onChange={(e) => update('description', e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm h-16 resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400">Category</label>
            <select
              value={enemy.category}
              onChange={(e) => update('category', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            >
              {Object.keys(categoryColors).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400">Sprite</label>
            <input
              type="text"
              value={enemy.sprite}
              onChange={(e) => update('sprite', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm font-mono"
            />
          </div>
        </div>
      </div>

      {/* Base Stats */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Base Stats</h3>
        <StatEditor stats={enemy.baseStats} onChange={(s) => update('baseStats', s)} />
      </div>

      {/* Scaling */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Per-Minute Scaling</h3>
        <StatEditor stats={enemy.scaling} onChange={(s) => update('scaling', s)} />
      </div>

      {/* Behavior */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Behavior</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400">Type</label>
            <select
              value={enemy.behavior.type}
              onChange={(e) => updateNested('behavior', 'type', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            >
              <option value="chase">Chase</option>
              <option value="ranged">Ranged</option>
              <option value="charger">Charger</option>
              <option value="summoner">Summoner</option>
              <option value="phaser">Phaser</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400">Aggro Range</label>
            <input
              type="number"
              value={enemy.behavior.aggroRange}
              onChange={(e) => updateNested('behavior', 'aggroRange', parseInt(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400">Attack Range</label>
            <input
              type="number"
              value={enemy.behavior.attackRange}
              onChange={(e) => updateNested('behavior', 'attackRange', parseInt(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400">Attack Cooldown</label>
            <input
              type="number"
              step={0.1}
              value={enemy.behavior.attackCooldown}
              onChange={(e) => updateNested('behavior', 'attackCooldown', parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Spawning */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Spawning</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400">Min Minute</label>
            <input
              type="number"
              value={enemy.spawning.minMinute}
              onChange={(e) => updateNested('spawning', 'minMinute', parseInt(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400">Max Minute</label>
            <input
              type="number"
              value={enemy.spawning.maxMinute}
              onChange={(e) => updateNested('spawning', 'maxMinute', parseInt(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400">Base Weight</label>
            <input
              type="number"
              value={enemy.spawning.baseWeight}
              onChange={(e) => updateNested('spawning', 'baseWeight', parseInt(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400">Group Size</label>
            <div className="flex gap-1">
              <input
                type="number"
                value={enemy.spawning.groupSizeMin}
                onChange={(e) => updateNested('spawning', 'groupSizeMin', parseInt(e.target.value) || 1)}
                className="w-1/2 bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                placeholder="Min"
              />
              <input
                type="number"
                value={enemy.spawning.groupSizeMax}
                onChange={(e) => updateNested('spawning', 'groupSizeMax', parseInt(e.target.value) || 1)}
                className="w-1/2 bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                placeholder="Max"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Drops */}
      <div className="bg-gray-800 rounded-lg p-3 space-y-3">
        <h3 className="text-sm font-medium text-gray-300">Drops</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400">XP Orb Size</label>
            <select
              value={enemy.drops.xpOrbSize}
              onChange={(e) => updateNested('drops', 'xpOrbSize', e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400">Health Drop %</label>
            <input
              type="number"
              step={0.01}
              min={0}
              max={1}
              value={enemy.drops.healthDropChance}
              onChange={(e) => updateNested('drops', 'healthDropChance', parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400">Gold Drop %</label>
            <input
              type="number"
              step={0.01}
              min={0}
              max={1}
              value={enemy.drops.goldDropChance}
              onChange={(e) => updateNested('drops', 'goldDropChance', parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            />
          </div>
          {enemy.drops.chestDropChance !== undefined && (
            <div>
              <label className="text-xs text-gray-400">Chest Drop %</label>
              <input
                type="number"
                step={0.01}
                min={0}
                max={1}
                value={enemy.drops.chestDropChance}
                onChange={(e) => updateNested('drops', 'chestDropChance', parseFloat(e.target.value) || 0)}
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Validation Page
const ValidationPage = ({ weapons, passives, enemies }) => {
  const issues = useMemo(() => {
    const results = [];
    
    // Check weapon evolution references
    weapons.forEach(w => {
      if (w.evolution?.catalystPassiveId) {
        if (!passives.find(p => p.id === w.evolution.catalystPassiveId)) {
          results.push({ type: 'error', category: 'Weapons', message: `"${w.name}" references non-existent catalyst "${w.evolution.catalystPassiveId}"` });
        }
      }
      if (w.evolution?.evolvedWeaponId) {
        if (!weapons.find(ew => ew.id === w.evolution.evolvedWeaponId)) {
          results.push({ type: 'error', category: 'Weapons', message: `"${w.name}" references non-existent evolved weapon "${w.evolution.evolvedWeaponId}"` });
        }
      }
      if (w.levelScaling.length !== w.maxLevel - 1 && !w.isEvolved) {
        results.push({ type: 'warning', category: 'Weapons', message: `"${w.name}" has ${w.levelScaling.length} level scalings but maxLevel is ${w.maxLevel} (expected ${w.maxLevel - 1})` });
      }
    });

    // Check passives catalyst references
    passives.forEach(p => {
      if (p.isCatalyst && p.catalystFor.length === 0) {
        results.push({ type: 'warning', category: 'Passives', message: `"${p.name}" is marked as catalyst but has no weapons assigned` });
      }
      p.catalystFor.forEach(wId => {
        if (!weapons.find(w => w.id === wId)) {
          results.push({ type: 'error', category: 'Passives', message: `"${p.name}" references non-existent weapon "${wId}"` });
        }
      });
    });

    // Check enemy references
    enemies.forEach(e => {
      if (e.baseEnemyId && !enemies.find(be => be.id === e.baseEnemyId)) {
        results.push({ type: 'error', category: 'Enemies', message: `"${e.name}" references non-existent base enemy "${e.baseEnemyId}"` });
      }
      if (e.spawning.minMinute > e.spawning.maxMinute) {
        results.push({ type: 'error', category: 'Enemies', message: `"${e.name}" has minMinute (${e.spawning.minMinute}) > maxMinute (${e.spawning.maxMinute})` });
      }
    });

    // Check for duplicate IDs
    const allIds = [...weapons.map(w => w.id), ...passives.map(p => p.id), ...enemies.map(e => e.id)];
    const seen = new Set();
    allIds.forEach(id => {
      if (seen.has(id)) {
        results.push({ type: 'error', category: 'Global', message: `Duplicate ID found: "${id}"` });
      }
      seen.add(id);
    });

    return results;
  }, [weapons, passives, enemies]);

  const errors = issues.filter(i => i.type === 'error');
  const warnings = issues.filter(i => i.type === 'warning');

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      <h2 className="text-lg font-semibold">Content Validation</h2>
      
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-orange-400">{weapons.length}</div>
          <div className="text-sm text-gray-400">Weapons</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-blue-400">{passives.length}</div>
          <div className="text-sm text-gray-400">Passives</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-red-400">{enemies.length}</div>
          <div className="text-sm text-gray-400">Enemies</div>
        </div>
      </div>

      {issues.length === 0 ? (
        <div className="bg-green-900/30 border border-green-700 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle className="text-green-400" size={24} />
          <span className="text-green-300">All validation checks passed!</span>
        </div>
      ) : (
        <div className="space-y-4">
          {errors.length > 0 && (
            <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 space-y-2">
              <h3 className="font-medium text-red-300 flex items-center gap-2">
                <AlertTriangle size={18} /> {errors.length} Error{errors.length > 1 ? 's' : ''}
              </h3>
              {errors.map((issue, i) => (
                <div key={i} className="text-sm text-red-200 pl-6">
                  <span className="text-red-400">[{issue.category}]</span> {issue.message}
                </div>
              ))}
            </div>
          )}
          
          {warnings.length > 0 && (
            <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-4 space-y-2">
              <h3 className="font-medium text-yellow-300 flex items-center gap-2">
                <AlertTriangle size={18} /> {warnings.length} Warning{warnings.length > 1 ? 's' : ''}
              </h3>
              {warnings.map((issue, i) => (
                <div key={i} className="text-sm text-yellow-200 pl-6">
                  <span className="text-yellow-400">[{issue.category}]</span> {issue.message}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Main Dashboard Component
export default function BeetWarriorsDashboard() {
  const [activeTab, setActiveTab] = useState('weapons');
  const [weapons, setWeapons] = useState(initialWeapons);
  const [passives, setPassives] = useState(initialPassives);
  const [enemies, setEnemies] = useState(initialEnemies);
  const [selectedId, setSelectedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showExport, setShowExport] = useState(false);

  // Get current data based on tab
  const currentData = activeTab === 'weapons' ? weapons : activeTab === 'passives' ? passives : enemies;
  const setCurrentData = activeTab === 'weapons' ? setWeapons : activeTab === 'passives' ? setPassives : setEnemies;

  // Filter by search
  const filteredData = currentData.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedItem = currentData.find(item => item.id === selectedId);

  const handleItemChange = useCallback((updated) => {
    setCurrentData(prev => prev.map(item => item.id === updated.id ? updated : item));
  }, [setCurrentData]);

  const handleDelete = useCallback(() => {
    if (selectedId && confirm(`Delete ${selectedItem?.name}?`)) {
      setCurrentData(prev => prev.filter(item => item.id !== selectedId));
      setSelectedId(null);
    }
  }, [selectedId, selectedItem, setCurrentData]);

  const handleAdd = () => {
    const baseId = `new_${activeTab.slice(0, -1)}_${Date.now()}`;
    let newItem;
    
    if (activeTab === 'weapons') {
      newItem = {
        id: baseId, name: "New Weapon", description: "", icon: "", rarity: "common", maxLevel: 8, isEvolved: false,
        baseStats: { damage: 10, cooldown: 1.0, projectileSpeed: 300, projectileCount: 1, area: 1.0, piercing: 0, knockback: 0.5 },
        levelScaling: [], behavior: { type: "directional", targetingMode: "nearest", firePattern: "burst", spread: 0 },
        evolution: { catalystPassiveId: null, evolvedWeaponId: null, unlocksAbilityId: null }
      };
    } else if (activeTab === 'passives') {
      newItem = {
        id: baseId, name: "New Passive", description: "", icon: "", rarity: "common", maxLevel: 5,
        isCatalyst: false, catalystFor: [], baseStats: {}, levelScaling: [], specialEffect: null, tags: []
      };
    } else {
      newItem = {
        id: baseId, name: "New Enemy", description: "", sprite: "", category: "swarmer",
        baseStats: { maxHp: 10, damage: 5, moveSpeed: 60, xpValue: 1, goldValue: 0 },
        scaling: { hpPerMinute: 0.5, damagePerMinute: 0.2 },
        behavior: { type: "chase", aggroRange: 800, attackRange: 16, attackCooldown: 1.0 },
        spawning: { minMinute: 0, maxMinute: 30, baseWeight: 50, groupSizeMin: 1, groupSizeMax: 3 },
        drops: { xpOrbSize: "small", healthDropChance: 0.01, goldDropChance: 0.05 },
        elite: null
      };
    }
    
    setCurrentData(prev => [...prev, newItem]);
    setSelectedId(baseId);
  };

  const exportJson = (type) => {
    const data = type === 'weapons' ? { weapons } : type === 'passives' ? { passives } : { enemies };
    return JSON.stringify(data, null, 2);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="h-screen bg-gray-900 text-white flex flex-col">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2">
          🥕 Beet Warriors Content Editor
        </h1>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowExport(!showExport)}
            className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-sm"
          >
            <Download size={16} /> Export
          </button>
        </div>
      </header>

      {/* Export Modal */}
      {showExport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowExport(false)}>
          <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold mb-4">Export JSON Files</h2>
            {['weapons', 'passives', 'enemies'].map(type => (
              <div key={type} className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium capitalize">{type}.json</span>
                  <button 
                    onClick={() => copyToClipboard(exportJson(type))}
                    className="flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300"
                  >
                    <Copy size={14} /> Copy
                  </button>
                </div>
                <pre className="bg-gray-900 p-3 rounded text-xs overflow-x-auto max-h-40">
                  {exportJson(type)}
                </pre>
              </div>
            ))}
            <button 
              onClick={() => setShowExport(false)}
              className="w-full mt-4 py-2 bg-gray-700 hover:bg-gray-600 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <nav className="bg-gray-800 border-b border-gray-700 px-4 flex gap-1">
        {[
          { id: 'weapons', icon: Swords, label: 'Weapons' },
          { id: 'passives', icon: Shield, label: 'Passives' },
          { id: 'enemies', icon: Bug, label: 'Enemies' },
          { id: 'validate', icon: CheckCircle, label: 'Validate' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setSelectedId(null); setSearchQuery(''); }}
            className={`flex items-center gap-2 px-4 py-2 text-sm border-b-2 transition-colors ${
              activeTab === tab.id 
                ? 'border-blue-500 text-blue-400' 
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'validate' ? (
          <ValidationPage weapons={weapons} passives={passives} enemies={enemies} />
        ) : (
          <>
            {/* Sidebar List */}
            <aside className="w-64 bg-gray-850 border-r border-gray-700 flex flex-col">
              {/* Search */}
              <div className="p-3 border-b border-gray-700">
                <div className="relative">
                  <Search size={16} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded pl-8 pr-3 py-1.5 text-sm"
                  />
                </div>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto">
                {filteredData.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-gray-700 transition-colors ${
                      selectedId === item.id ? 'bg-gray-700' : ''
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${
                      activeTab === 'weapons' ? rarityColors[item.rarity] :
                      activeTab === 'passives' ? rarityColors[item.rarity] :
                      categoryColors[item.category]
                    }`} />
                    <span className="flex-1 truncate text-sm">{item.name}</span>
                    {activeTab === 'weapons' && item.isEvolved && (
                      <span className="text-xs text-yellow-500">★</span>
                    )}
                    {activeTab === 'passives' && item.isCatalyst && (
                      <span className="text-xs text-purple-500">◆</span>
                    )}
                    {activeTab === 'enemies' && item.elite?.isElite && (
                      <span className="text-xs text-yellow-500">⚡</span>
                    )}
                  </button>
                ))}
              </div>

              {/* Add Button */}
              <div className="p-3 border-t border-gray-700">
                <button
                  onClick={handleAdd}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-green-600 hover:bg-green-500 rounded text-sm"
                >
                  <Plus size={16} /> Add New
                </button>
              </div>
            </aside>

            {/* Editor Panel */}
            {activeTab === 'weapons' && (
              <WeaponEditor 
                weapon={selectedItem} 
                passives={passives}
                weapons={weapons}
                onChange={handleItemChange} 
                onDelete={handleDelete}
              />
            )}
            {activeTab === 'passives' && (
              <PassiveEditor 
                passive={selectedItem}
                weapons={weapons}
                onChange={handleItemChange} 
                onDelete={handleDelete}
              />
            )}
            {activeTab === 'enemies' && (
              <EnemyEditor 
                enemy={selectedItem}
                enemies={enemies}
                onChange={handleItemChange} 
                onDelete={handleDelete}
              />
            )}
          </>
        )}
      </div>

      {/* Status Bar */}
      <footer className="bg-gray-800 border-t border-gray-700 px-4 py-2 text-xs text-gray-400 flex justify-between">
        <span>
          {activeTab !== 'validate' && `${filteredData.length} ${activeTab}`}
          {activeTab === 'validate' && 'Content validation'}
        </span>
        <span>Hot-reload: Ready</span>
      </footer>
    </div>
  );
}
