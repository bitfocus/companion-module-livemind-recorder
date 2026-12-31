import { InstanceStatus, TCPHelper } from '@companion-module/base'
import { parseTags } from './xml.js'

export const ALL_SLOTS = 0

export class Recorder {
	/** @type {{ source: string | undefined, recording: number, listening: boolean }[]} index 0 stands for all slots */
	slots

	#tcp
	#events
	#truncateSource
	#received = ''
	#uid = 0

	/**
	 * @param {{ host: string, port: number, slotCount: number, truncateSource: boolean }} options
	 * @param {{ onStatus: Function, onLog: Function, onVersion: Function, onSlot: Function }} events
	 */
	constructor({ host, port, slotCount, truncateSource }, events) {
		this.slots = Array.from({ length: slotCount + 1 }, () => ({ source: undefined, recording: 0, listening: false }))
		this.#events = events
		this.#truncateSource = truncateSource
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the computer that runs Recorder')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onLog('debug', `Network error: ${err.message}`))
		this.#tcp.on('connect', () => (this.#received = ''))
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
	}

	destroy() {
		if (this.#tcp?.isConnected) this.#send([['recording_unsubscribe']])
		this.#tcp?.destroy()
	}

	/** @param {number[]} slots */
	setRecording(slots, on) {
		const tag = on ? 'recording_start' : 'recording_stop'
		const targets = slots.includes(ALL_SLOTS) ? [ALL_SLOTS] : slots
		if (targets.length) this.#send(targets.map((slot) => [tag, slot]))
	}

	/** Recorder doesn't report which slot it plays, so this only keeps track of the commands */
	setListening(slot, on) {
		if (!this.#send([[on ? 'listen' : 'listen_off', slot]]) || !this.slots[slot]) return
		this.slots[slot].listening = on
		this.#events.onSlot(slot)
	}

	refresh() {
		this.#send([['status', ALL_SLOTS]])
	}

	/** @param {[name: string, slot?: number][]} commands */
	#send(commands) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return false
		}
		const xml = commands
			.map(([name, slot]) => `<${name}${slot === undefined ? '' : ` slot="${slot}"`} uid="${++this.#uid}" />\r\n`)
			.join('')
		this.#events.onLog('debug', `Sending: ${xml.trim()}`)
		this.#tcp.sendAsync(xml).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
		return true
	}

	#receive(text) {
		const lines = (this.#received + text).split('\r\n')
		this.#received = lines.pop()
		for (const line of lines) {
			if (line) this.#events.onLog('debug', `Received: ${line}`)
			for (const { name, attributes } of parseTags(line)) this.#handle(name, attributes)
		}
	}

	#handle(name, attributes) {
		switch (name) {
			case 'hello':
				this.#events.onVersion(attributes.release, attributes.protocol === '1' ? '1.0.0' : attributes.protocol)
				this.#send([['recording_subscribe']])
				this.refresh()
				break
			case 'failure':
				this.#events.onLog('error', `Recorder refused a command: ${attributes.reason}`)
				break
			case 'slot':
				this.#update(attributes.id, {
					recording: Number(attributes.recording),
					source: this.#sourceName(attributes.source ?? ''),
				})
				break
			case 'recording':
				this.#update(attributes.slot, { recording: Number(attributes.state) })
				break
			case 'recording_all':
				this.#update(ALL_SLOTS, { recording: Number(attributes.state) })
				this.refresh()
				break
		}
	}

	#update(slot, change) {
		if (!this.slots[slot]) {
			const message = 'Recorder has more slots than set in this connection'
			this.#events.onLog('warn', `${message}: slot ${slot} is ignored`)
			this.#events.onStatus(InstanceStatus.UnknownWarning, message)
			return
		}
		Object.assign(this.slots[slot], change)
		this.#events.onSlot(Number(slot))
	}

	#sourceName(source) {
		const start = source.indexOf('(')
		return this.#truncateSource && start > 0 ? source.slice(start) : source
	}
}
