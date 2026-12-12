/** Fixed, local playback preferences. No paths, animation names or URLs supplied by callers. */
export const AMBIENT_PREFERENCE_ACTIONS = Object.freeze(['reading', 'looking-around', 'stretching-wings']);
export const VARIANT_PREFERENCE_ACTIONS = Object.freeze(['running', 'review', 'waiting']);
export const AMBIENT_PREFERENCE_VALUES = Object.freeze(['prefer', 'normal', 'rare', 'off']);
export const VARIANT_PREFERENCE_VALUES = Object.freeze(['auto', 'current', 'classic']);
export const DEFAULT_ACTION_PREFERENCES = Object.freeze({
  ambient: Object.freeze(Object.fromEntries(AMBIENT_PREFERENCE_ACTIONS.map(name => [name, 'normal']))),
  variants: Object.freeze(Object.fromEntries(VARIANT_PREFERENCE_ACTIONS.map(name => [name, 'auto']))),
});
const plain = value => !!value && typeof value === 'object' && !Array.isArray(value) &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));
const groupValid = (value, names, choices) => plain(value) && Object.keys(value).length > 0 &&
  Object.keys(value).every(key => names.includes(key) && choices.includes(value[key]));

/** A patch may contain one group or a subset of that group's fixed keys. */
export function validActionPreferences(value) {
  return plain(value) && Object.keys(value).length > 0 && Object.keys(value).every(key => ['ambient', 'variants'].includes(key)) &&
    (!Object.hasOwn(value, 'ambient') || groupValid(value.ambient, AMBIENT_PREFERENCE_ACTIONS, AMBIENT_PREFERENCE_VALUES)) &&
    (!Object.hasOwn(value, 'variants') || groupValid(value.variants, VARIANT_PREFERENCE_ACTIONS, VARIANT_PREFERENCE_VALUES));
}

/** Legacy or malformed stored values receive defaults without rewriting storage. */
export function normalizeActionPreferences(value) {
  const pick = (group, names, choices, fallback) => Object.fromEntries(names.map(name =>
    [name, plain(value) && plain(value[group]) && Object.hasOwn(value[group], name) && choices.includes(value[group][name]) ? value[group][name] : fallback]));
  return {
    ambient: pick('ambient', AMBIENT_PREFERENCE_ACTIONS, AMBIENT_PREFERENCE_VALUES, 'normal'),
    variants: pick('variants', VARIANT_PREFERENCE_ACTIONS, VARIANT_PREFERENCE_VALUES, 'auto'),
  };
}

export function mergeActionPreferences(current, patch) {
  if (!validActionPreferences(patch)) throw new Error('invalid-action-preferences');
  const normalized = normalizeActionPreferences(current);
  return { ambient: { ...normalized.ambient, ...patch.ambient }, variants: { ...normalized.variants, ...patch.variants } };
}

export function ambientWeight(name, weight, preferences) {
  const choice = preferences?.[name];
  return choice === 'off' ? 0 : choice === 'prefer' ? weight * 2 : choice === 'rare' ? weight / 4 : weight;
}

/** Auto keeps historical task playback exact; explicit choices are priorities, not locks. */
export function preferredTaskVariant(name, preferences, history, available = []) {
  if (!VARIANT_PREFERENCE_ACTIONS.includes(name)) return name;
  const choice = preferences?.[name];
  if (!['current', 'classic'].includes(choice) || !available.includes(name + '-classic')) return name;
  const primary = choice === 'classic' ? name + '-classic' : name;
  const prior = history?.get(name);
  return prior?.name === primary && prior.count >= 2 ? (primary === name ? name + '-classic' : name) : primary;
}

export function recordTaskVariant(history, name) {
  if (typeof name !== 'string') return false;
  const logical = name.endsWith('-classic') ? name.slice(0, -8) : name;
  if (!VARIANT_PREFERENCE_ACTIONS.includes(logical)) return false;
  const prior = history.get(logical);
  history.set(logical, { name, count: prior?.name === name ? Math.min(2, prior.count + 1) : 1 });
  return true;
}
