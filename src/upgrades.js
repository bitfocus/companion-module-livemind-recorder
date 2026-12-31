import { DEFAULT_PORT, DEFAULT_SLOTS } from './config.js'

const toNumbers = (value) => (Array.isArray(value) ? value.map(Number) : Number(value))

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: some slot numbers were text, and logging the messages was a setting
	(_context, { config, actions, feedbacks }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (config) {
			delete config.verbose
			config.port = Number(config.port) || DEFAULT_PORT
			config.slotsToCreate = Number(config.slotsToCreate) || DEFAULT_SLOTS
			result.updatedConfig = config
		}
		for (const action of actions) {
			if (action.actionId === 'refreshStatus') action.options = {}
			else if (action.options.slot?.value !== undefined)
				action.options.slot.value = toNumbers(action.options.slot.value)
			result.updatedActions.push(action)
		}
		for (const feedback of feedbacks) {
			if (feedback.options.slot?.value === undefined) continue
			feedback.options.slot.value = toNumbers(feedback.options.slot.value)
			result.updatedFeedbacks.push(feedback)
		}
		return result
	},
]
