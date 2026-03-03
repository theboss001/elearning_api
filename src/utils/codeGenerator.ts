import { randomBytes } from 'node:crypto';

/**
 * This function generates a unique instructor code with a given prefix and length.
 * @param prefix - The prefix for the instructor code.
 * @param len - The length of the random part of the code.
 * @returns The generated instructor code.
 */
export function codeGenerator(prefix: string, len: number): string {
	const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
	const charactersLength = characters.length;
	let result = prefix + '-';
	for (let i = 0; i < len; i++) {
		result += characters.charAt(Math.floor(Math.random() * charactersLength));
	}
	return result;
}

const GRACEFUL_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
const ALPHABET_SIZE = GRACEFUL_ALPHABET.length;

export const INSTRUCTOR_CODE_LENGTH_MIN = 8;
export const INSTRUCTOR_CODE_LENGTH_MAX = 12;

/**
 * Generates a graceful instructor code (no prefix).
 * Safe: uses crypto.randomBytes (CSPRNG). Uniqueness enforced by DB + subscriber check.
 * Performant: O(length) work, one extra SELECT per insert in the subscriber (indexed lookup).
 */
export function generateInstructorCode(length?: number): string {
	const len =
		length ??
		INSTRUCTOR_CODE_LENGTH_MIN +
			Math.floor(
				randomBytes(1)[0]! % (INSTRUCTOR_CODE_LENGTH_MAX - INSTRUCTOR_CODE_LENGTH_MIN + 1),
			);
	const bytes = randomBytes(len);
	let code = '';
	for (let i = 0; i < len; i++) {
		code += GRACEFUL_ALPHABET[bytes[i]! % ALPHABET_SIZE];
	}
	return code;
}

export const INSTRUCTOR_CODE_COMBINATIONS =
	(ALPHABET_SIZE ** (INSTRUCTOR_CODE_LENGTH_MAX + 1) -
		ALPHABET_SIZE ** INSTRUCTOR_CODE_LENGTH_MIN) /
	(ALPHABET_SIZE - 1);
