import { randomBytes } from 'node:crypto';

/**
 * Buffers a block of random bytes and serves uniform indices via rejection sampling.
 * Generates bytes in bulk upfront to avoid per-character syscall overhead.
 * Refetches a new buffer only when the current one is exhausted.
 */
class RandomBuffer {
	private buf: Buffer;
	private pos = 0;

	constructor(size: number) {
		this.buf = randomBytes(size);
	}

	uniformIndex(max: number): number {
		const limit = Math.floor(256 / max) * max;
		let byte: number;
		do {
			if (this.pos >= this.buf.length) {
				this.buf = randomBytes(this.buf.length);
				this.pos = 0;
			}
			byte = this.buf[this.pos++]!;
		} while (byte >= limit);
		return byte % max;
	}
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
	// Allocate 2× the code length to cover worst-case byte rejection in the sampling loop.
	const rng = new RandomBuffer(len * 2);
	let result = prefix + '-';
	for (let i = 0; i < len; i++) {
		result += characters[rng.uniformIndex(charactersLength)];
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
	// Pick the code length: if provided, use it directly; otherwise sample uniformly.
	const len =
		length !== undefined
			? length
			: INSTRUCTOR_CODE_LENGTH_MIN + new RandomBuffer(1).uniformIndex(rangeSize);
	// Allocate 2× the code length to cover worst-case byte rejection in the sampling loop.
	const rng = new RandomBuffer(len * 2);
	let code = '';
	for (let i = 0; i < len; i++) {
		code += GRACEFUL_ALPHABET[rng.uniformIndex(ALPHABET_SIZE)];
	}
	return code;
}

/** Total number of unique instructor codes across all allowed lengths (bigint to avoid precision loss). */
export const INSTRUCTOR_CODE_COMBINATIONS: bigint =
	(BigInt(ALPHABET_SIZE) ** BigInt(INSTRUCTOR_CODE_LENGTH_MAX + 1) -
		BigInt(ALPHABET_SIZE) ** BigInt(INSTRUCTOR_CODE_LENGTH_MIN)) /
	BigInt(ALPHABET_SIZE - 1);
