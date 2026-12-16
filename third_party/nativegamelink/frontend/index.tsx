// Ceptyka modification: independent branding, English-only presentation and/or integration configuration; see NOTICE.
import './steam/browser-protection-bootstrap';
import plugin from './runtime/app';
import { gdlText, loc, displayLanguage, localNumber, SPANISH_TRANSLATIONS } from './steam/localization';
const OTHER_LANGUAGE_TRANSLATIONS = {};
import { TAIGA_GDL_TEXT } from './steam/taiga-translations';
import { TAIGA_TOKEN_FALLBACKS } from './steam/taiga-token-fallbacks';
const SPANISH_TOKEN_FALLBACKS = {};

// Ceptyka: usado pelo teste de tradução (tests/ngl-i18n.test.mjs) para rodar o código real em todos os idiomas.
export const __taigaI18n = { gdlText, loc, displayLanguage, localNumber, tables: { taiga: TAIGA_GDL_TEXT, other: OTHER_LANGUAGE_TRANSLATIONS, spanish: SPANISH_TRANSLATIONS, tokens: TAIGA_TOKEN_FALLBACKS, spanishTokens: SPANISH_TOKEN_FALLBACKS } };

export default plugin;
