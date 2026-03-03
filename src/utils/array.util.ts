/**
 * Normalizes an array of unknown values to a string array (trimmed, non-empty).
 * Numbers are converted to strings; other types become empty string and are filtered out.
 */
export function normalizeStringArray(input?: unknown[]): string[] {
	return Array.isArray(input)
		? input
				.map(value =>
					typeof value === 'string'
						? value.trim()
						: typeof value === 'number'
							? value.toString()
							: '',
				)
				.filter(v => v.length > 0)
		: [];
}
