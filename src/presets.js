import { combineRgb } from '@companion-module/base'
import { NOT_READY_STYLE } from './feedbacks.js'
import { RECORD, STOP } from './icons.js'
import { ALL_SLOTS } from './recorder.js'

const WHITE = combineRgb(255, 255, 255)
const RED = combineRgb(200, 0, 0)
const DARK_RED = combineRgb(40, 0, 0)
const TEAL = combineRgb(0, 102, 102)

const SLOT = { isExpression: true, value: '$(local:slot)' }
const SLOTS = { isExpression: true, value: '[$(local:slot)]' }

/** @param {string} label of the connection, for its variables */
export function getPresets(label, slotCount) {
	const press = (actionId, options = {}) => ({ down: [{ actionId, options }], up: [] })
	const preset = (name, style, steps, feedbacks = []) => ({
		type: 'simple',
		name,
		style: { size: 18, color: WHITE, bgcolor: DARK_RED, ...style },
		steps,
		feedbacks,
	})
	const forSlot = (...args) => ({
		...preset(...args),
		localVariables: [{ variableType: 'simple', variableName: 'slot', startupValue: 1 }],
	})
	const icon = (png64) => ({ png64, alignment: 'center:bottom', pngalignment: 'center:top' })
	const recording = { feedbackId: 'slotIsRecording', options: { slot: SLOT }, style: { bgcolor: RED } }

	const presets = {
		startAll: preset(
			'Record all slots',
			{ text: 'Record All Slots', size: 'auto', bgcolor: TEAL },
			[press('startRecordingSlot', { slot: [ALL_SLOTS] })],
			[{ feedbackId: 'slotIsRecording', options: { slot: ALL_SLOTS }, style: { bgcolor: RED } }],
		),
		stopAll: preset('Stop recording all slots', { text: 'Stop Recording All Slots', size: 'auto', bgcolor: TEAL }, [
			press('stopRecordingSlot', { slot: [ALL_SLOTS] }),
		]),
		refresh: preset(
			'Refresh the status of all slots',
			{ text: 'Refresh all slot status', size: 'auto', bgcolor: combineRgb(0, 48, 63) },
			[press('refreshStatus')],
		),
		start: forSlot(
			'Start recording',
			{ text: 'Rec $(local:slot)', ...icon(RECORD) },
			[press('startRecordingSlot', { slot: SLOTS })],
			[recording],
		),
		stop: forSlot('Stop recording', { text: 'Stop $(local:slot)', ...icon(STOP) }, [
			press('stopRecordingSlot', { slot: SLOTS }),
		]),
		toggle: forSlot(
			'Start and stop recording',
			{
				text: `REC $(local:slot)\\n$(${label}:sourceSlot_$(local:slot))`,
				size: 14,
				png64: RECORD,
				alignment: 'center:bottom',
			},
			[press('startRecordingSlot', { slot: SLOTS }), press('stopRecordingSlot', { slot: SLOTS })],
			[recording, { feedbackId: 'slotNotReady', options: { slot: SLOT }, style: NOT_READY_STYLE }],
		),
		listen: forSlot(
			'Start and stop listening',
			{ text: 'Listen\\nSlot $(local:slot)', bgcolor: combineRgb(0, 0, 100) },
			[press('startListenSlot', { slot: SLOT }), press('stopListenSlot', { slot: SLOT })],
			[{ feedbackId: 'slotIsListening', options: { slot: SLOT }, style: { bgcolor: combineRgb(0, 0, 240) } }],
		),
	}

	const templateValues = Array.from({ length: slotCount }, (_, i) => ({ name: `Slot ${i + 1}`, value: i + 1 }))
	const section = (id, name) => ({
		id,
		name,
		definitions: [
			{
				id,
				name: presets[id].name,
				type: 'template',
				presetId: id,
				templateVariableName: 'slot',
				templateValues,
			},
		],
	})
	return {
		presets,
		structure: [
			{ id: 'commands', name: 'Commands', definitions: ['startAll', 'stopAll', 'refresh'] },
			section('start', 'Record'),
			section('stop', 'Stop Recording'),
			section('toggle', 'Record Toggle'),
			section('listen', 'Listen'),
		],
	}
}
