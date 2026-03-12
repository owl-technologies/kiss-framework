import { KissSerializableData } from "../kiss-serializable-data.js"

/**
 * Validates that the decorated value is strictly equal to the provided value.
 *
 * @param obj Expected value.
 * @returns A field or accessor decorator that keeps the original property
 * behavior intact.
 */
export function Is(obj: any) {
    return function <T extends KissSerializableData, V>(
        accessor: any | ClassAccessorDecoratorTarget<T, V>,
        context: ClassFieldDecoratorContext<T, V> | ClassAccessorDecoratorContext<T, V>
    ) {
        context.addInitializer(
            function () {
                const value = this[context.name]
                if (value !== obj) {
                    throw new Error(`Field <${String(context.name)}> value ${ value } must be equal to ${ obj }.`)
                }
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
