import { InstanceBase, InstanceStatus } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, DEFAULT_SLOTS, getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { Recorder } from './recorder.js'
import { UpgradeScripts } from './upgrades.js'
import { getVariables } from './variables.js'

export { UpgradeScripts }

const STATUS_NAMES = {
	[InstanceStatus.Ok]: 'Connected',
	[InstanceStatus.UnknownWarning]: 'Error',
	[InstanceStatus.ConnectionFailure]: 'Error',
}

export default class RecorderInstance extends InstanceBase {
	/** @type {Recorder | undefined} */
	device

	async init(config) {
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		const slotCount = config.slotsToCreate || DEFAULT_SLOTS
		this.setActionDefinitions(getActions(this, slotCount))
		this.setFeedbackDefinitions(getFeedbacks(this, slotCount))
		this.setVariableDefinitions(getVariables(slotCount))
		const { structure, presets } = getPresets(this.label, slotCount)
		this.setPresetDefinitions(structure, presets)
		this.device = new Recorder(
			{ host: config.host, port: config.port || DEFAULT_PORT, slotCount, truncateSource: config.truncateSource },
			{
				onStatus: (status, message) => {
					this.updateStatus(status, message)
					this.setVariableValues({ status: STATUS_NAMES[status] ?? 'Not Connected' })
				},
				onLog: (level, message) => this.log(level, message),
				onVersion: (version, apiVersion) => this.setVariableValues({ version, apiVersion }),
				onSlot: (slot) => this.#showSlot(slot),
			},
		)
		this.checkAllFeedbacks()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#showSlot(slot) {
		const { recording, source } = this.device.slots[slot]
		this.setVariableValues({
			[`recordingSlot_${slot}`]: recording,
			...(slot && { [`sourceSlot_${slot}`]: source }),
		})
		this.checkFeedbacks('slotIsRecording', 'slotIsStopped', 'slotNotReady', 'slotIsListening', 'slotIsStopListening')
	}
}
