import { ALL_SLOTS } from './recorder.js'
import { slotChoices, slotChoicesWithAll } from './slots.js'

export function getActions(instance, slotCount) {
	const record = (name, on) => ({
		name,
		options: [
			{
				type: 'multidropdown',
				id: 'slot',
				label: 'Slots',
				default: [ALL_SLOTS],
				choices: slotChoicesWithAll(slotCount),
				minSelection: 1,
			},
		],
		callback: ({ options }) => instance.device?.setRecording(options.slot, on),
	})
	const listen = (name, on) => ({
		name,
		options: [{ type: 'dropdown', id: 'slot', label: 'Slot', default: 1, choices: slotChoices(slotCount) }],
		callback: ({ options }) => instance.device?.setListening(options.slot, on),
	})
	return {
		startRecordingSlot: record('Start Recording Slot', true),
		stopRecordingSlot: record('Stop Recording Slot', false),
		startListenSlot: listen('Start Listening Slot', true),
		stopListenSlot: listen('Stop Listening Slot', false),
		refreshStatus: {
			name: 'Refresh status of all slots',
			options: [],
			callback: () => instance.device?.refresh(),
		},
	}
}
