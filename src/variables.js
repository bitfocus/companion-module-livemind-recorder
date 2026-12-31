export function getVariables(slotCount) {
	const variables = {
		version: { name: 'Version of Livemind Recorder' },
		apiVersion: { name: 'API version of Livemind Recorder' },
		status: { name: 'Connection status' },
		recordingSlot_0: { name: 'All slots: recording' },
	}
	for (let slot = 1; slot <= slotCount; slot++) {
		variables[`recordingSlot_${slot}`] = { name: `Slot ${slot}: recording` }
		variables[`sourceSlot_${slot}`] = { name: `Slot ${slot}: source` }
	}
	return variables
}
