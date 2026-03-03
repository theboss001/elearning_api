import { randomBytes } from 'node:crypto';

/**
 * Returns a uniform random integer in [0, max) using rejection sampling to avoid modulo bias.
 */
function uniformRandomIndex(max: number): number {
	const limit = Math.floor(256 / max) * max;
	let byte: number;
	do {
		byte = randomBytes(1)[0]!;
	} while (byte >= limit);
	return byte % max;
}

/**
 * This function generates a unique instructor code with a given prefix and length.
 * Safe: uses crypto.randomBytes (CSPRNG).
 * @param prefix - The prefix for the instructor code.
 * @param len - The length of the random part of the code.
 * @returns The generated instructor code.
 */
export function codeGenerator(prefix: string, len: number): string {
	const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
	const charactersLength = characters.length;
	let result = prefix + '-';
	for (let i = 0; i < len; i++) {
		result += characters[uniformRandomIndex(charactersLength)];
	}
	return result;
}

const GRACEFUL_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
const ALPHABET_SIZE = GRACEFUL_ALPHABET.length;

export const INSTRUCTOR_CODE_LENGTH_MIN = 8;
export const INSTRUCTOR_CODE_LENGTH_MAX = 12;

/**
 * Generates a graceful instructor code (no prefix).
 * Safe: uses crypto.randomBytes (CSPRNG) with rejection sampling to avoid modulo bias.
 * Uniqueness enforced by DB + subscriber check.
 * Performant: O(length) work, one extra SELECT per insert in the subscriber (indexed lookup).
 */
export function generateInstructorCode(length?: number): string {
	const rangeSize = INSTRUCTOR_CODE_LENGTH_MAX - INSTRUCTOR_CODE_LENGTH_MIN + 1;
	const len = length ?? INSTRUCTOR_CODE_LENGTH_MIN + uniformRandomIndex(rangeSize);
	let code = '';
	for (let i = 0; i < len; i++) {
		code += GRACEFUL_ALPHABET[uniformRandomIndex(ALPHABET_SIZE)];
	}
	return code;
}

/** Total number of unique instructor codes across all allowed lengths (bigint to avoid precision loss). */
export const INSTRUCTOR_CODE_COMBINATIONS: bigint =
	(BigInt(ALPHABET_SIZE) ** BigInt(INSTRUCTOR_CODE_LENGTH_MAX + 1) -
		BigInt(ALPHABET_SIZE) ** BigInt(INSTRUCTOR_CODE_LENGTH_MIN)) /
	BigInt(ALPHABET_SIZE - 1);
