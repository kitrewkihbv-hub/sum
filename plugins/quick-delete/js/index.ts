/**
 * Quick Delete, ported to Valenced from the Revenge plugin by Purple_Ξye™ and The Sun.
 * Original: https://purple-eyez.github.io/RevengePlugins/QuickDelete/
 *
 * Skips the "Delete Message" / "Delete Embed" confirmation popup and confirms it directly.
 */
import { lookupModule } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { instead } from '@valenced/patcher'
import SettingsPage from './settings'
import { currentSettings } from './storage'

// Discord translation keys for the confirmation texts (same hashes as the Revenge version).
const KEYS = {
	message: { hash: 'AMvpS4', setting: 'autoConfirmMessage' },
	embed: { hash: 'vXZ+Fo', setting: 'autoConfirmEmbed' },
} as const

type Kind = keyof typeof KEYS

interface IntlModule {
	intl: { string(message: unknown): string }
	t: Record<string, unknown>
}

interface PopupModule {
	show(...args: any[]): unknown
}

/** Resolves the localized text for each confirmation kind, when this Discord build exposes it. */
function resolveMatchers(): Partial<Record<Kind, string>> {
	const found = lookupModule(withProps('intl'))
	if (found.length === 0) return {}

	const { intl, t } = found[0] as unknown as IntlModule
	const matchers: Partial<Record<Kind, string>> = {}

	for (const kind of Object.keys(KEYS) as Kind[]) {
		try {
			matchers[kind] = intl.string(t[KEYS[kind].hash])
		} catch {
			// Key not present in this Discord build, so that kind is left unpatched.
		}
	}

	return matchers
}

export default plugin({
	start({ cleanup }) {
		const matchers = resolveMatchers()

		const found = lookupModule(withProps('show', 'openLazy'))
		if (found.length === 0) return

		const popup = found[0] as unknown as PopupModule

		const unpatch = instead(
			popup,
			'show',
			(args: any[], original: (...a: any[]) => unknown) => {
				const info = args?.[0]
				const title = info?.children?.props?.title
				const body = info?.body

				const isConfirmPopup =
					typeof info?.onConfirm === 'function' &&
					(typeof title === 'string' || typeof body === 'string')

				if (!isConfirmPopup) return original(...args)

				const shouldConfirm = (kind: Kind) => {
					const matcher = matchers[kind]
					if (!matcher) return false

					if (!currentSettings()[KEYS[kind].setting]) return false

					return (
						(typeof title === 'string' && title.includes(matcher)) ||
						(typeof body === 'string' && body.includes(matcher))
					)
				}

				return shouldConfirm('message') || shouldConfirm('embed')
					? info.onConfirm()
					: original(...args)
			},
		)

		cleanup(unpatch)
	},

	SettingsComponent: SettingsPage,
})
