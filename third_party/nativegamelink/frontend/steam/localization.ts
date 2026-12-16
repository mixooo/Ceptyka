// Ceptyka modification: independent branding, English-only presentation and/or integration configuration; see NOTICE.
import { backendLog } from '../api/backend';
import { escapeRegex } from '../core/text';
const OTHER_LANGUAGE_TRANSLATIONS: Record<string, Record<string, string>> = {};
const SPANISH_TOKEN_FALLBACKS: Record<string, string> = {};
import { TAIGA_TOKEN_FALLBACKS } from './taiga-token-fallbacks';
import { TAIGA_GDL_TEXT } from './taiga-translations';
import { GDL_STEAM_TOKEN_SPECS, STEAM_LANGUAGE_TO_LOCALE, type SteamUiTokenSpec } from './token-specs';

export { SPANISH_TOKEN_FALLBACKS, GDL_STEAM_TOKEN_SPECS, STEAM_LANGUAGE_TO_LOCALE, type SteamUiTokenSpec };

let localizationDocumentProvider: (() => Document | null) | null = null;

export function setLocalizationDocumentProvider(provider: (() => Document | null) | null): void {
	localizationDocumentProvider = provider;
}

export function steamLocalizationManager(): any | null {
	try {
		const providedDocument = localizationDocumentProvider?.() || null;
		if ((window as any).LocalizationManager) return (window as any).LocalizationManager;
		if ((providedDocument?.defaultView as any)?.LocalizationManager) return (providedDocument?.defaultView as any).LocalizationManager;
		if ((document?.defaultView as any)?.LocalizationManager) return (document?.defaultView as any).LocalizationManager;
		if ((window as any).parent?.LocalizationManager) return (window as any).parent.LocalizationManager;
		if ((window as any).top?.LocalizationManager) return (window as any).top.LocalizationManager;
		if ((window as any).opener?.LocalizationManager) return (window as any).opener.LocalizationManager;
		const popupMap = (window as any).g_PopupManager?.m_mapPopups;
		if (popupMap && typeof popupMap.values === 'function') {
			for (const popup of popupMap.values()) {
				const lm = popup?.m_popup?.LocalizationManager || popup?.value?.LocalizationManager || popup?.LocalizationManager;
				if (lm) return lm;
			}
		}
		return null;
	} catch { return null; }
}

export const SPANISH_TRANSLATIONS: Record<string, string> = {};

export function detectSynchronousSteamLanguage(): string | null {
	const normalizeDetectedLanguage = (value: unknown): string | null => {
		const raw = String(value || '').trim().toLowerCase().replace(/_/g, '-');
		if (!raw || !/^[a-z0-9-]+$/i.test(raw)) return null;
		const base = raw.split('-')[0];
		const mapped = LOCALE_TO_STEAM_LANG[raw] || LOCALE_TO_STEAM_LANG[base] || raw.replace(/-/g, '_');
		return /^[a-z0-9_]+$/i.test(mapped) ? mapped : null;
	};
	try {
		const lm = steamLocalizationManager();
		if (lm) {
			const strELang = String(lm.m_strELanguage || lm.m_strLanguage || lm.m_Language || '').toLowerCase();
			const normalized = normalizeDetectedLanguage(strELang);
			if (normalized) return normalized;
			const locales: string[] = lm.m_rgLocalesToUse || [];
			for (const raw of locales) {
				const detected = normalizeDetectedLanguage(raw);
				if (detected) return detected;
			}
		}
	} catch {}

	try {
		const sc = (window as any).SteamClient || (window as any).parent?.SteamClient || (window as any).opener?.SteamClient;
		const syncLang = sc?.Settings?.GetCurrentLanguageSync?.() || sc?.User?.GetLanguageSync?.() || sc?.System?.GetLanguageSync?.();
		const normalized = normalizeDetectedLanguage(syncLang);
		if (normalized) return normalized;
	} catch {}

	try {
		const gStr = String((window as any).g_strLanguage || (window as any).parent?.g_strLanguage || (window as any).opener?.g_strLanguage || '').toLowerCase();
		const normalized = normalizeDetectedLanguage(gStr);
		if (normalized) return normalized;
	} catch {}

	try {
		const docLang = String(document.documentElement.lang || document.querySelector('html')?.getAttribute('lang') || (window as any).parent?.document?.documentElement?.lang || (window as any).opener?.document?.documentElement?.lang || '').toLowerCase();
		const normalized = normalizeDetectedLanguage(docLang);
		if (normalized) return normalized;
	} catch {}

	try {
		const ach = loc('AppDetails_SectionTitle_Achievements', '');
		if (ach && LANG_FINGERPRINT[ach]) {
			const tie = LANG_TIEBREAK[ach];
			if (tie) {
				return tie[loc('AppDetails_SectionTitle_Friends', '')] || Object.values(tie)[0];
			}
			return LANG_FINGERPRINT[ach];
		}
	} catch {}

	try {
		const navLang = String(navigator.language || (navigator as any).userLanguage || '').toLowerCase();
		if (navLang) {
			if (LOCALE_TO_STEAM_LANG[navLang]) return LOCALE_TO_STEAM_LANG[navLang];
			const base = navLang.split('-')[0];
			if (LOCALE_TO_STEAM_LANG[base]) return LOCALE_TO_STEAM_LANG[base];
		}
	} catch {}

	return null;
}

export function isSpanishLanguage(): boolean {
	const taiga = taigaSteamLanguage();
	if (taiga) return taiga === 'spanish' || taiga === 'latam';
	const lang = String(steamLanguageSync() || detectSynchronousSteamLanguage() || '').toLowerCase();
	if (lang === 'spanish' || lang === 'latam') return true;
	try {
		const lm = steamLocalizationManager();
		const locales: string[] = lm?.m_rgLocalesToUse || [];
		for (const l of locales) {
			if (String(l).toLowerCase().startsWith('es')) return true;
		}
		if (lm?.m_strELanguage === 'spanish' || lm?.m_strELanguage === 'latam') return true;
	} catch {}
	try {
		const navLang = String(navigator.language || (navigator as any).userLanguage || '').toLowerCase();
		if (navLang.startsWith('es')) return true;
	} catch {}
	return false;
}

// Ceptyka: a página inteira segue o idioma escolhido no Ceptyka.
//  1. texto oficial da Steam, só quando a Steam está nesse mesmo idioma (nunca o "fallback" em inglês da Steam);
//  2. tabela do Ceptyka no idioma escolhido;
//  3. texto padrão do código.
// Tokens com texto padrão vazio servem só para reconhecer rótulos da própria Steam: esses seguem o idioma da Steam.
export function displayLanguage(): string { return 'english'; }
function sameAsSteamLanguage(language: string): boolean {
	const steamOwn = detectSynchronousSteamLanguage();
	if (!steamOwn) return true;
	const spanish = (l: string) => l === 'spanish' || l === 'latam';
	return steamOwn === language || (spanish(steamOwn) && spanish(language));
}
function steamTokenValue(cleanToken: string, includeFallback: boolean): string {
	try {
		const lm = steamLocalizationManager();
		const current = lm?.m_mapTokens?.get?.(cleanToken);
		if (typeof current === 'string' && current.length > 0) return current;
		if (!includeFallback) return '';
		const value = lm?.m_mapFallbackTokens?.get?.(cleanToken) ?? lm?.Localize?.(cleanToken);
		return typeof value === 'string' && value.length > 0 ? value : '';
	} catch { return ''; }
}
function ownTokenText(language: string, cleanToken: string): string {
	const own = TAIGA_TOKEN_FALLBACKS[language]?.[cleanToken];
	if (own) return own;
	if (language === 'spanish' || language === 'latam') return SPANISH_TOKEN_FALLBACKS[cleanToken] || '';
	return '';
}

export function loc(token: string, fallbackEnglish: string): string {
	const cleanToken = String(token || '').replace(/^#/, '');
	if (!fallbackEnglish) return steamTokenValue(cleanToken, true) || fallbackEnglish;
	const language = displayLanguage(), same = sameAsSteamLanguage(language);
	if (same) { const official = steamTokenValue(cleanToken, false); if (official) return official; }
	const own = ownTokenText(language, cleanToken);
	if (own) return own;
	if (language === 'english') return TAIGA_TOKEN_FALLBACKS.english[cleanToken] || (same ? steamTokenValue(cleanToken, true) : '') || fallbackEnglish;
	return fallbackEnglish;
}

export const LOCALE_TO_STEAM_LANG: Record<string, string> = {
	en: 'english', english: 'english',
	de: 'german', german: 'german',
	fr: 'french', french: 'french',
	it: 'italian', italian: 'italian',
	ko: 'koreana', korean: 'koreana', koreana: 'koreana',
	es: 'spanish', 'es-419': 'latam', 'es-mx': 'latam', 'es-ar': 'latam', 'es-cl': 'latam', 'es-co': 'latam', 'es-pe': 'latam',
	'zh-cn': 'schinese', 'zh-sg': 'schinese', 'zh-hans': 'schinese', 'zh-tw': 'tchinese', 'zh-hk': 'tchinese', 'zh-hant': 'tchinese',
	ru: 'russian', th: 'thai', ja: 'japanese', pt: 'portuguese', 'pt-br': 'brazilian',
	pl: 'polish', da: 'danish', nl: 'dutch', fi: 'finnish', no: 'norwegian', nb: 'norwegian', nn: 'norwegian',
	sv: 'swedish', hu: 'hungarian', cs: 'czech', ro: 'romanian', tr: 'turkish',
	ar: 'arabic', bg: 'bulgarian', el: 'greek', uk: 'ukrainian', vi: 'vietnamese',
	id: 'indonesian', ms: 'malay',
};

export const LANG_FINGERPRINT: Record<string, string> = {
	'الإنجازات': 'arabic', 'Conquistas': 'brazilian', 'Постижения': 'bulgarian',
	'Achievementy': 'czech', 'Præstationer': 'danish', 'Prestaties': 'dutch',
	'Achievements': 'english', 'Logros': 'spanish', 'Saavutukset': 'finnish', 'Succès': 'french',
	'Errungenschaften': 'german', 'Επιτεύγματα': 'greek', 'Teljesítmények': 'hungarian',
	'Achievement': 'italian', '実績': 'japanese', '도전 과제': 'koreana',
	'Prestasjoner': 'norwegian', 'Osiągnięcia': 'polish', 'Proezas': 'portuguese',
	'Realizări': 'romanian', 'Достижения': 'russian', 'Prestationer': 'swedish',
	'รางวัลความสำเร็จ': 'thai', 'Başarımlar': 'turkish', 'Досягнення': 'ukrainian',
	'Thành tựu': 'vietnamese', '成就': 'schinese', 'Pencapaian': 'indonesian',
};

export const LANG_TIEBREAK: Record<string, Record<string, string>> = {
	'Logros': { 'Amigos que juegan a este juego': 'spanish', 'Amigos que juegan': 'latam' },
	'成就': { '玩过的好友': 'schinese', '遊玩過的好友': 'tchinese' },
	'Pencapaian': { 'Teman yang bermain': 'indonesian', 'Rakan yang bermain': 'malay' },
};

export const STEAM_LANGUAGE_CACHE_KEY = 'gdl_steam_language_v1';

export let _steamLanguage: string | null = (() => {
	try {
		const cached = String(localStorage.getItem(STEAM_LANGUAGE_CACHE_KEY) || '').toLowerCase();
		return /^[a-z_]+$/.test(cached) ? cached : null;
	} catch { return null; }
})();

let lastSynchronousLanguageProbe = 0;

// Ceptyka: a página segue o idioma escolhido no Ceptyka, não o da Steam.
const TAIGA_LANGUAGE: Record<string, string> = { 'pt-BR': 'brazilian', en: 'english', es: 'latam', fr: 'french', de: 'german' };
export function taigaSteamLanguage(): string | null { return 'english'; }

export function steamLanguageSync(): string | null {
	const taiga = taigaSteamLanguage();
	if (taiga) { if (taiga !== _steamLanguage) commitSteamLanguage(taiga); return taiga; }
	const now = Date.now();
	if (_steamLanguage && now - lastSynchronousLanguageProbe < 1000) return _steamLanguage;
	lastSynchronousLanguageProbe = now;
	const syncDetected = detectSynchronousSteamLanguage();
	if (syncDetected) {
		if (syncDetected !== _steamLanguage) commitSteamLanguage(syncDetected);
		return _steamLanguage || syncDetected;
	}
	return _steamLanguage;
}

export type SteamLanguageListener = (language: string, previousLanguage: string | null) => void;

export const steamLanguageListeners = new Set<SteamLanguageListener>();

export let steamLanguageWatchTimer: ReturnType<typeof setInterval> | null = null;

export function subscribeSteamLanguageChange(listener: SteamLanguageListener): () => void {
	steamLanguageListeners.add(listener);
	return () => { steamLanguageListeners.delete(listener); };
}

export function commitSteamLanguage(language: string): string {
	const raw = String(language || '').toLowerCase().replace(/_/g, '-');
	const base = raw.split('-')[0];
	const mapped = LOCALE_TO_STEAM_LANG[raw] || LOCALE_TO_STEAM_LANG[base] || raw.replace(/-/g, '_');
	const next = /^[a-z_]+$/.test(mapped) ? mapped : 'english';
	const previous = _steamLanguage;
	_steamLanguage = next;
	try { localStorage.setItem(STEAM_LANGUAGE_CACHE_KEY, next); } catch {}
	if (previous !== next) {
		backendLog(`Steam language changed: ${previous || 'unknown'} -> ${next}`);
		for (const listener of Array.from(steamLanguageListeners)) {
			try { listener(next, previous); } catch (e) { backendLog('Steam language listener failed: ' + e); }
		}
	}
	return next;
}

export function startSteamLanguageWatcher(): void {
	// Steam client always restarts whenever the user changes interface language.
}

export function stopSteamLanguageWatcher(): void {
	if (!steamLanguageWatchTimer) return;
	clearInterval(steamLanguageWatchTimer);
	steamLanguageWatchTimer = null;
}

export async function getSteamLanguage(forceRefresh = false): Promise<string> {
	const taiga = taigaSteamLanguage();
	if (taiga) return taiga === _steamLanguage ? taiga : commitSteamLanguage(taiga);
	if (_steamLanguage && !forceRefresh) return _steamLanguage;
	let lang = '';

	// 1. Ask the client directly
	try {
		const sc = (window as any).SteamClient || (window as any).parent?.SteamClient || (window as any).opener?.SteamClient;
		if (typeof sc?.Settings?.GetCurrentLanguage === 'function') {
			const l = await sc.Settings.GetCurrentLanguage();
			if (typeof l === 'string' && /^[a-z0-9_-]+$/i.test(l)) lang = l;
		} else if (typeof sc?.User?.GetLanguage === 'function') {
			const l = await sc.User.GetLanguage();
			if (typeof l === 'string' && /^[a-z0-9_-]+$/i.test(l)) lang = l;
		} else if (typeof sc?.System?.GetLanguage === 'function') {
			const l = await sc.System.GetLanguage();
			if (typeof l === 'string' && /^[a-z0-9_-]+$/i.test(l)) lang = l;
		}
	} catch {}

	// 2. Synchronous detect via manager, cookies or fingerprinting
	if (!lang) {
		const sync = detectSynchronousSteamLanguage();
		if (sync) lang = sync;
	}

	if (lang) {
		const committed = commitSteamLanguage(lang);
		backendLog('Steam language detected: ' + committed);
		return committed;
	}
	return _steamLanguage || 'english';
}


export function officialSteamText(fallbackEnglish: string, preferredTokens: string[] = []): string {
	const lm = steamLocalizationManager();
	if (!lm) return fallbackEnglish;
	for (const token of preferredTokens) {
		const cleanToken = String(token || '').replace(/^#/, '');
		const localized = lm?.m_mapTokens?.get?.(cleanToken) ?? lm?.Localize?.(cleanToken);
		if (typeof localized === 'string' && localized.trim()) return localized;
		const fallback = lm?.m_mapFallbackTokens?.get?.(cleanToken);
		if (typeof fallback === 'string' && fallback.trim()) return fallback;
	}
	return fallbackEnglish;
}

export function applySteamTemplateValues(text: string, values: Record<string, string | number>, params: string[]): string {
	let result = text;
	for (const [name, value] of Object.entries(values)) {
		result = result.replace(new RegExp(`\\{${escapeRegex(name)}\\}`, 'g'), String(value));
	}
	params.forEach((name, index) => {
		const value = values[name];
		if (value === undefined) return;
		result = result.replace(new RegExp(`%${index + 1}\\$s`, 'g'), String(value));
	});
	return result;
}

const GDL_CUSTOM_LANGUAGE_TRANSLATIONS: Record<string, Record<string, string>> = {
	spanish: SPANISH_TRANSLATIONS,
	latam: SPANISH_TRANSLATIONS,
	...OTHER_LANGUAGE_TRANSLATIONS,
};

export function gdlText(key: string, fallbackEnglish: string, values: Record<string, string | number> = {}): string {
	let spec = GDL_STEAM_TOKEN_SPECS[key] || {};
	if (key === 'achievements_unlocked' && Number(values.unlocked) >= Number(values.total) && Number(values.total) > 0) {
		spec = { ...spec, tokens: ['AppDetails_PlayerUnlockedPercentAll', ...(spec.tokens || [])] };
	}
	const params = spec.params || Object.keys(values);
	const language = displayLanguage(), same = sameAsSteamLanguage(language);
	let localized = '';
	if (same) for (const token of spec.tokens || []) { localized = steamTokenValue(String(token || '').replace(/^#/, ''), language === 'english'); if (localized) break; }
	if (!localized) localized = TAIGA_GDL_TEXT[language]?.[key] || GDL_CUSTOM_LANGUAGE_TRANSLATIONS[language]?.[key] || '';
	if (!localized && (language === 'spanish' || language === 'latam')) localized = SPANISH_TOKEN_FALLBACKS[key] || '';
	if (!localized) localized = fallbackEnglish || TAIGA_GDL_TEXT.english[key] || '';
	// Ceptyka: nenhum texto visível cita o nome do plugin original (a licença MIT fica nos avisos do Ceptyka).
	return applySteamTemplateValues(localized, values, params).replace(/NativeGameLink(?: for Steam)?|Native ?Game ?Link/g, 'Ceptyka');
}

// Ceptyka: números com a vírgula/ponto do idioma escolhido (ex.: 76,2% em português).
export function localNumber(value: number, digits = 1, trimZero = false): string {
	try { return Number(value).toLocaleString(steamIntlLocale(), { minimumFractionDigits: trimZero ? 0 : digits, maximumFractionDigits: digits }); }
	catch { const fixed = Number(value).toFixed(digits); return trimZero ? fixed.replace(/\.0+$/, '') : fixed; }
}

export function steamIntlLocale(): string {
	return STEAM_LANGUAGE_TO_LOCALE[String(steamLanguageSync() || 'english').toLowerCase()] || 'en-US';
}
