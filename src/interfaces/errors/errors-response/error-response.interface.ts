export interface IErrorsResponseFormat {
	/**
	 * Fallback response
	 */
	response?: any;
	/**
	 * Fallback description
	 */
	description?: any;

	status?: number;
	/**
	 * Exception cause
	 */
	cause?: any;

	/**
	 * stack trace
	 */
	stack: any;
}
