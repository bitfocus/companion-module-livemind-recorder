import { combineRgb } from '@companion-module/base'
import { RECORD_NOT_AVAILABLE } from './icons.js'
import { ALL_SLOTS } from './recorder.js'
import { slotChoices, slotChoicesWithAll } from './slots.js'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)

export const NOT_READY_STYLE = {
	color: combineRgb(110, 110, 110),
	bgcolor: combineRgb(60, 60, 60),
	png64: RECORD_NOT_AVAILABLE,
}

export function getFeedbacks(instance, slotCount) {
	const feedback = (name, defaultStyle, withAll, check) => ({
		type: 'boolean',
		name,
		defaultStyle,
		options: [
			{
				type: 'dropdown',
				id: 'slot',
				label: 'Slot',
				default: withAll ? ALL_SLOTS : 1,
				choices: withAll ? slotChoicesWithAll(slotCount) : slotChoices(slotCount),
			},
		],
		callback: ({ options }) => {
			const slot = instance.device?.slots[options.slot]
			return slot ? check(slot) : false
		},
	})
	return {
		slotIsRecording: feedback(
			'Slot is Recording',
			{ color: WHITE, bgcolor: combineRgb(200, 0, 0) },
			true,
			(slot) => slot.recording === 1,
		),
		slotIsStopped: feedback('Slot is Stopped', { color: WHITE, bgcolor: BLACK }, true, (slot) => slot.recording === 0),
		slotNotReady: feedback(
			'Slot is Not Ready (has no source)',
			NOT_READY_STYLE,
			false,
			(slot) => !slot.source || slot.source === 'none',
		),
		slotIsListening: feedback(
			'Slot Listening',
			{ color: WHITE, bgcolor: combineRgb(0, 0, 255) },
			false,
			(slot) => slot.listening,
		),
		slotIsStopListening: feedback(
			'Slot Stop Listening',
			{ color: WHITE, bgcolor: BLACK },
			false,
			(slot) => !slot.listening,
		),
	}
}
