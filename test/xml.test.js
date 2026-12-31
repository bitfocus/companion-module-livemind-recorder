import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpgradeScripts } from '../src/upgrades.js'
import { parseTags } from '../src/xml.js'

test('reads the messages of Recorder', () => {
	assert.deepEqual(
		parseTags('<status uid="1"><slot id="1" source="PC (A &gt; B &#39;1&#39;)" recording="1" /></status>'),
		[
			{ name: 'status', attributes: { uid: '1' } },
			{ name: 'slot', attributes: { id: '1', source: "PC (A > B '1')", recording: '1' } },
		],
	)
})

test('slot numbers of older presets become numbers', () => {
	const value = (v) => ({ isExpression: false, value: v })
	const { updatedActions, updatedFeedbacks } = UpgradeScripts[0](
		{ currentConfig: {} },
		{
			config: null,
			actions: [{ actionId: 'startRecordingSlot', options: { slot: value(['3']) } }],
			feedbacks: [{ feedbackId: 'slotIsRecording', options: { slot: value('3') } }],
		},
	)
	assert.deepEqual(updatedActions[0].options.slot.value, [3])
	assert.equal(updatedFeedbacks[0].options.slot.value, 3)
})
