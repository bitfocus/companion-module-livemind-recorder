import { ALL_SLOTS } from './recorder.js'

export const slotChoices = (count) => Array.from({ length: count }, (_, i) => ({ id: i + 1, label: `Slot ${i + 1}` }))

export const slotChoicesWithAll = (count) => [{ id: ALL_SLOTS, label: 'All Connected Slots' }, ...slotChoices(count)]
