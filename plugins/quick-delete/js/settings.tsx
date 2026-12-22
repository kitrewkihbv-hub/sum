import { FormSwitch } from '@valenced/components'
import { ScrollView, Text, View } from 'react-native'
import { currentSettings, storage } from './storage'
import type { QuickDeleteSettings } from './storage'

const ROWS: {
	key: keyof QuickDeleteSettings
	label: string
	subLabel: string
}[] = [
	{
		key: 'autoConfirmMessage',
		label: 'Messages',
		subLabel: 'Deletes messages without confirmation',
	},
	{
		key: 'autoConfirmEmbed',
		label: 'Embeds',
		subLabel: 'Deletes embeds without confirmation',
	},
]

export default function Settings() {
	// `use()` subscribes this component to storage changes, so the switches re-render on update.
	const settings = currentSettings(storage.use())

	return (
		<ScrollView
			style={{ flex: 1 }}
			contentContainerStyle={{ paddingVertical: 24, paddingHorizontal: 16 }}
		>
			<Text
				style={{
					color: '#B5BAC1',
					fontSize: 12,
					fontWeight: '600',
					marginBottom: 8,
				}}
			>
				SETTINGS
			</Text>
			{ROWS.map(({ key, label, subLabel }) => (
				<View
					key={key}
					style={{
						flexDirection: 'row',
						alignItems: 'center',
						justifyContent: 'space-between',
						paddingVertical: 12,
					}}
				>
					<View style={{ flex: 1, paddingRight: 12 }}>
						<Text style={{ color: '#F2F3F5', fontSize: 16 }}>{label}</Text>
						<Text style={{ color: '#B5BAC1', fontSize: 13, marginTop: 2 }}>
							{subLabel}
						</Text>
					</View>
					<FormSwitch
						value={settings[key]}
						onValueChange={v => storage.set({ [key]: v })}
					/>
				</View>
			))}
		</ScrollView>
	)
}
