import { skillCategories, skillNotes } from '../data/skills';
import { Spellbook, roman } from './Spellbook';

const rows = skillCategories.map((c, i) => ({
  kicker: `Chapter ${roman(i)}`,
  title: c.category,
  items: c.items.map((s) => ({ key: s, label: s, pop: skillNotes[s] })),
}));

export const Skills = () => <Spellbook rows={rows} hint="Tap an underlined skill to see where I have used it." />;
