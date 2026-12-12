/* Shared local display-name policy for settings, IPC and native windows. */
(function () {
  'use strict';
  const MAX_NAME_LENGTH = 24;
  const DEFAULT_NAMES = Object.freeze({ 'zh-CN': '霜铃 GPT', 'zh-TW': '霜鈴 GPT', en: 'Shuangling GPT' });
  // Keep emoji joiners, combining marks and ordinary punctuation. Reject
  // invisible direction overrides, line breaks and malformed UTF-16 instead.
  const forbidden = /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069]/u;
  function normalizeName(value) {
    if (typeof value !== 'string' || forbidden.test(value)) return null;
    const normalized = value.normalize('NFC').trim();
    const characters = Array.from(normalized);
    if (characters.length > MAX_NAME_LENGTH || characters.some(character => {
      const code = character.codePointAt(0);
      return code >= 0xd800 && code <= 0xdfff;
    })) return null;
    return normalized;
  }
  function displayName(value, language = 'zh-CN') {
    return normalizeName(value) || DEFAULT_NAMES[language] || DEFAULT_NAMES['zh-CN'];
  }
  const api = Object.freeze({ MAX_NAME_LENGTH, normalizeName, displayName });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.shuanglingName = api;
})();
