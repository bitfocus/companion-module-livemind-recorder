const TAG = /<([\w-]+)((?:\s+[\w-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\/?>/g
const ATTRIBUTE = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

const decode = (text) =>
	text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (entity, hex, decimal, name) => {
		if (name) return ENTITIES[name] ?? entity
		return String.fromCodePoint(hex ? parseInt(hex, 16) : Number(decimal))
	})

/**
 * Recorder only uses tags with attributes, so this is all it takes to read its messages
 * @returns {{ name: string, attributes: Record<string, string> }[]}
 */
export function parseTags(xml) {
	return [...xml.matchAll(TAG)].map(([, name, attributes]) => ({
		name,
		attributes: Object.fromEntries(
			[...attributes.matchAll(ATTRIBUTE)].map(([, key, double, single]) => [key, decode(double ?? single)]),
		),
	}))
}
