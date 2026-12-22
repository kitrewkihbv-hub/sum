import { getJsonStorage, pluginStoragePathFor } from '@valenced/json-storage'

export const PLUGIN_ID = 'com.purpleeyez.quickdelete'

export interface QuickDeleteSettings {
	autoConfirmMessage: boolean
	autoConfirmEmbed: boolean
}

export const DEFAULT_SETTINGS: QuickDeleteSettings = {
	autoConfirmMessage: true,
	autoConfirmEmbed: true,
}

// Per-plugin settings file, stored in the plugin's own storage directory.
export const storage = getJsonStorage<QuickDeleteSettings>(
	pluginStoragePathFor(PLUGIN_ID, 'settings.json'),
	{
		default: DEFAULT_SETTINGS,
		load: true,
	},
)

/** Settings with defaults filled in, read from the cache (synchronous). */
export function currentSettings(
	live?: Partial<QuickDeleteSettings> | null,
): QuickDeleteSettings {
	return {
		...DEFAULT_SETTINGS,
		...(live ?? (storage.cache as Partial<QuickDeleteSettings> | undefined)),
	}
}
