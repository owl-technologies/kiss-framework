/**
 * Throws an error when the condition is falsy and otherwise returns the
 * original value.
 */
export const assert = (condition: any, message: string) => {
    if (!condition) {
      throw new Error(message);
    }
    return condition;
  }
  
