export const DEFAULT_PORT = 9099
export const DEFAULT_SLOTS = 9

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the computer that runs Recorder',
			width: 8,
			default: '127.0.0.1',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'port',
			label: 'Port',
			width: 4,
			default: DEFAULT_PORT,
			min: 1,
			max: 65535,
		},
		{
			type: 'dropdown',
			id: 'slotsToCreate',
			label: 'Number of slots',
			description: 'Has to match the Grid Size in the settings of Recorder',
			width: 6,
			default: DEFAULT_SLOTS,
			choices: [
				{ id: 4, label: '4 Slots (2x2)' },
				{ id: 6, label: '6 Slots (3x2)' },
				{ id: 9, label: '9 Slots (3x3)' },
				{ id: 12, label: '12 Slots (4x3)' },
				{ id: 16, label: '16 Slots (4x4) (2+8) (2+14)' },
			],
		},
		{
			type: 'checkbox',
			id: 'truncateSource',
			label: 'Remove the computer name from NDI source names',
			description: '"COMPUTER (Test)" becomes "(Test)"',
			width: 6,
			default: false,
		},
	]
}
