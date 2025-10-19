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
