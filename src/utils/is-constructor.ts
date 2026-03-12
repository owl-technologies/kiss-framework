/**
 * Constructor type guard helper.
 */
export type AnyConstructor<T = any> = new (...args: any[]) => T;

/**
 * Detects whether the given function can be used with `new`.
 */
export function isConstructor<T = any>(fn: any): fn is AnyConstructor<T> {
    if (typeof fn !== 'function') return false;

    // 1) Native class syntax
    const str = Function.prototype.toString.call(fn);
    if (/^class\s/.test(str)) return true;

    // 2) Transpiled ES5 classes (have prototype methods beyond 'constructor')
    if (fn.prototype) {
        const protoProps = Object.getOwnPropertyNames(fn.prototype).filter(p => p !== 'constructor');
        if (protoProps.length > 0) return true;
    }

    // 3) Final check: constructibility without invoking fn body
    try {
        // Throws TypeError if fn is not a constructor
        Reflect.construct(String, [], fn as any);
        return true;
    } catch {
        return false;
    }
}
