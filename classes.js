// D&D 3.5 SRD core classes. Values per the SRD class tables.
// die: Hit Die size; bab: 'good'|'avg'|'poor'; fort/ref/will: 'good'|'poor';
// skill: skill points per level (before Int); classSkills: SRD class-skill list.
const CLASSES = {
  barbarian: {
    name: 'Barbarian', die: 12, bab: 'good', fort: 'good', ref: 'poor', will: 'poor', skill: 4,
    classSkills: ['Climb', 'Craft', 'Handle Animal', 'Intimidate', 'Jump', 'Listen', 'Ride', 'Survival', 'Swim'],
  },
  bard: {
    name: 'Bard', die: 6, bab: 'avg', fort: 'poor', ref: 'good', will: 'good', skill: 6,
    classSkills: ['Appraise', 'Balance', 'Bluff', 'Climb', 'Concentration', 'Craft', 'Decipher Script', 'Diplomacy', 'Disguise', 'Escape Artist', 'Gather Information', 'Hide', 'Jump', 'Knowledge (all)', 'Listen', 'Move Silently', 'Perform', 'Profession', 'Sense Motive', 'Sleight of Hand', 'Speak Language', 'Spellcraft', 'Swim', 'Tumble', 'Use Magic Device'],
  },
  cleric: {
    name: 'Cleric', die: 8, bab: 'avg', fort: 'good', ref: 'poor', will: 'good', skill: 2,
    classSkills: ['Concentration', 'Craft', 'Diplomacy', 'Heal', 'Knowledge (arcana)', 'Knowledge (history)', 'Knowledge (religion)', 'Knowledge (the planes)', 'Profession', 'Spellcraft'],
  },
  druid: {
    name: 'Druid', die: 8, bab: 'avg', fort: 'good', ref: 'poor', will: 'good', skill: 4,
    classSkills: ['Concentration', 'Craft', 'Diplomacy', 'Handle Animal', 'Heal', 'Knowledge (nature)', 'Listen', 'Profession', 'Ride', 'Spellcraft', 'Spot', 'Survival', 'Swim'],
  },
  fighter: {
    name: 'Fighter', die: 10, bab: 'good', fort: 'good', ref: 'poor', will: 'poor', skill: 2,
    classSkills: ['Climb', 'Craft', 'Handle Animal', 'Intimidate', 'Jump', 'Ride', 'Swim'],
  },
  monk: {
    name: 'Monk', die: 8, bab: 'avg', fort: 'good', ref: 'good', will: 'good', skill: 4,
    classSkills: ['Balance', 'Climb', 'Concentration', 'Craft', 'Diplomacy', 'Escape Artist', 'Hide', 'Jump', 'Knowledge (arcana)', 'Knowledge (religion)', 'Listen', 'Move Silently', 'Perform', 'Profession', 'Sense Motive', 'Spot', 'Swim', 'Tumble'],
  },
  paladin: {
    name: 'Paladin', die: 10, bab: 'good', fort: 'good', ref: 'poor', will: 'poor', skill: 2,
    classSkills: ['Concentration', 'Craft', 'Diplomacy', 'Handle Animal', 'Heal', 'Knowledge (nobility and royalty)', 'Knowledge (religion)', 'Profession', 'Ride', 'Sense Motive'],
  },
  ranger: {
    name: 'Ranger', die: 10, bab: 'good', fort: 'good', ref: 'good', will: 'poor', skill: 6,
    classSkills: ['Climb', 'Concentration', 'Craft', 'Handle Animal', 'Heal', 'Hide', 'Jump', 'Knowledge (dungeoneering)', 'Knowledge (geography)', 'Knowledge (nature)', 'Listen', 'Move Silently', 'Profession', 'Ride', 'Search', 'Spot', 'Survival', 'Swim', 'Use Rope'],
  },
  rogue: {
    name: 'Rogue', die: 6, bab: 'avg', fort: 'poor', ref: 'good', will: 'poor', skill: 8,
    classSkills: ['Appraise', 'Balance', 'Bluff', 'Climb', 'Craft', 'Decipher Script', 'Diplomacy', 'Disable Device', 'Disguise', 'Escape Artist', 'Forgery', 'Gather Information', 'Hide', 'Intimidate', 'Jump', 'Knowledge (local)', 'Listen', 'Move Silently', 'Open Lock', 'Perform', 'Profession', 'Search', 'Sense Motive', 'Sleight of Hand', 'Spot', 'Swim', 'Tumble', 'Use Magic Device', 'Use Rope'],
  },
  sorcerer: {
    name: 'Sorcerer', die: 4, bab: 'poor', fort: 'poor', ref: 'poor', will: 'good', skill: 2,
    classSkills: ['Bluff', 'Concentration', 'Craft', 'Knowledge (arcana)', 'Profession', 'Spellcraft'],
  },
  wizard: {
    name: 'Wizard', die: 4, bab: 'poor', fort: 'poor', ref: 'poor', will: 'good', skill: 2,
    classSkills: ['Concentration', 'Craft', 'Decipher Script', 'Knowledge (all)', 'Profession', 'Spellcraft'],
  },
};

// Ordered keys for populating dropdowns; 'custom' is handled specially in the UI.
const CLASS_ORDER = ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'wizard'];
