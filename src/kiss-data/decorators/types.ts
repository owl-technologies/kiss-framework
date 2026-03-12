// export type OpLink<To = any, From = any> = ClassAccessorDecoratorResult<To, From>;

/**
 * Resolves the awaited return type of a function.
 */
export type PromiseReturnType<T extends (...args: any) => any> = Awaited<ReturnType<T>>;

/**
 * Contract for link-like wrappers that expose transformed values and can be
 * serialized back to JSON.
 */
export type TransformableLink<To = any, From = any> = {
    transform?: ConstructorOrFunction<To>
    link: From;
    set(value: To): void;
    get(): To | Promise<To>; // this return type is the only difference between OpLink and ClassAccessorDecoratorResult
    toJSON(): any;
};

/**
 * Constructor signature used by the JSON initialization helpers.
 */
export type Constructor<T> = { new(...data: any[]): T };

/**
 * Either a constructor or a direct transform function that maps raw JSON to a
 * target type.
 */
export type ConstructorOrFunction<T> = Constructor<T> | ((data: any) => T);

/**
 * A constructor/function map keyed by discriminator values.
 */
export type ConstructorFunctionEnum<T> = Constructor<T> | ((data: any) => T) | { [key: string]: ConstructorOrFunction<T> };

// export type DecoratorContext<T extends 'field' | 'accessor'> =
//     T extends 'field'
//     ? ClassFieldDecoratorContext
//     : ClassAccessorDecoratorContext;
export type x = ClassAccessorDecoratorContext


/**
 * Yjs delta or an object that wraps delta operations under `ops`.
 */
export type Delta = DeltaOps | { ops : DeltaOps}
/**
 * YJS Delta format.
 * 
 * @see https://docs.yjs.dev/api/delta-format
 */
type DeltaOps = Array<{
    retain?: number;
    insert?: any;
    delete?: number;
    attributes?: {
        [key: string]: any;
    };
}>;

/**
 * Fetches or resolves data by content identifier and optionally transforms the
 * response into a target type.
 */
export type GatewayFn = <To>(cid: string, transform?: ConstructorOrFunction<To>, responseType?: 'arraybuffer' | 'json') => Promise<To>;
