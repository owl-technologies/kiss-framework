import { KissSerializableData } from "../kiss-serializable-data.js"

/**
 * Validates that the decorated numeric value is not below the given minimum
 * after initialization.
 *
 * @param min Lowest allowed value.
 * @returns A field or accessor decorator that keeps the original property
 * behavior intact.
 */
export function Min(min : number) {
    return function <T extends KissSerializableData, V>(
        accessor: any | ClassAccessorDecoratorTarget<T, V>,
        context: ClassFieldDecoratorContext<T, V> | ClassAccessorDecoratorContext<T, V>
    ) {
        context.addInitializer(
            function () {
                const value = this[context.name]
                if (value < min) throw new Error(`Field <${String(context.name)}> is lower than ${min}`)
            }
        )
        if (context.kind === 'field') {
            return function (this: T) {
                return this[context.name];
            } as any
        } else {
            return {
                get: function (this: T) {
                    return <ClassAccessorDecoratorTarget<T, V>>accessor.get.call(this);
                },
                set: function (this: T, value: V) {
                    return <ClassAccessorDecoratorTarget<T, V>>accessor.set.call(this, value);
                }
            } as any
        }
    }
}
