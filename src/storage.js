const PREFIX = 'sumquest-v1:';
const PROFILE_LIST_KEY = PREFIX + 'profiles';
const CURRENT_PROFILE_KEY = PREFIX + 'current';
const DEFAULT_PROFILES = ['Player 1'];

// Saves live under their own prefix so no player name can collide with the
// profile list. v1 stored saves at PREFIX + name, so a player named
// "profiles" overwrote the list.
const saveKey = (name) => PREFIX + 'save:' + name;
const legacySaveKey = (name) => (name === 'profiles' ? null : PREFIX + name);

export function load(name) {
  try {
    let json = localStorage.getItem(saveKey(name));
    if (json === null && legacySaveKey(name))
      json = localStorage.getItem(legacySaveKey(name));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** Returns false if the browser refused to store the save. */
export function save(name, state) {
  try {
    localStorage.setItem(saveKey(name), JSON.stringify(state));
    if (legacySaveKey(name)) localStorage.removeItem(legacySaveKey(name));
    return true;
  } catch {
    return false;
  }
}

export function profiles() {
  try {
    const list = JSON.parse(localStorage.getItem(PROFILE_LIST_KEY));
    if (
      Array.isArray(list) &&
      list.length > 0 &&
      list.every((name) => typeof name === 'string' && name)
    )
      return list;
  } catch {}
  return [...DEFAULT_PROFILES];
}

/** The profile played last, so the game reopens on it; else the first. */
export function currentProfile() {
  const list = profiles();
  try {
    const name = localStorage.getItem(CURRENT_PROFILE_KEY);
    if (list.includes(name)) return name;
  } catch {}
  return list[0];
}

export function setCurrentProfile(name) {
  try {
    localStorage.setItem(CURRENT_PROFILE_KEY, name);
  } catch {}
}

export function addProfile(name) {
  const list = profiles();
  if (!list.includes(name)) list.push(name);
  try {
    localStorage.setItem(PROFILE_LIST_KEY, JSON.stringify(list));
  } catch {}
  return list;
}
