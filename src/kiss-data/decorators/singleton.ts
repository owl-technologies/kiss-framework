import { Constructor } from "kiss-framework";

const SINGLETON_KEY = Symbol();

/**
 * Converts a class into a lazy singleton by caching the first constructed
 * instance on the prototype.
 *
 * @param target Class being decorated.
 * @returns A class decorator replacement that always returns the cached
 * instance.
 */
export const Singleton = <T extends Constructor<any>>(target: T, context: ClassDecoratorContext) => {
  return class extends (target as Constructor<any>) {
      constructor(...args: any) {
          if (!target.prototype[SINGLETON_KEY]) {
            //   console.log("Service constructor is a singleton");
              super(...args);
              target.prototype[SINGLETON_KEY] = this;
          }
          return target.prototype[SINGLETON_KEY] as T;
      }
  } as typeof target
};
