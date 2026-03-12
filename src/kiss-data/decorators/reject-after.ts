/**
 * Wraps an async method and rejects if it does not settle before the timeout.
 *
 * @param timeout Timeout in milliseconds.
 * @param message Error message prefix used for the rejection.
 * @returns A method decorator for promise-returning methods.
 */
export function RejectAfter(timeout: number, message: string) {
  return function <T, V extends (...args: any) => Promise<any>>(method: V, context: ClassMethodDecoratorContext<T, V>) {
    return async function (this: T, ...args: any) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timerPromise = new Promise<never>((_, reject) =>
        timer = setTimeout(() => reject(new Error(`message: ${message} stack: ${new Error().stack}`)), timeout)
      );
      const promise = method.apply(this, args);
      try {
        return await Promise.race([
          promise,
          timerPromise,
        ]);
      } finally {
        if (timer) {
          clearTimeout(timer);
        }
      }
    } as V;
  }
}
