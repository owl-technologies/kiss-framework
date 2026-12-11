// import { version } from '../../package.json';
import { metadata } from "../utils/reflect-metadata.js";
import { Required } from "./decorators/required.js";
import { InitJson } from "./initializers/init-json.js";
import { KissConfig } from "./kiss-config.js";
import { FIELD_METADATA, KissSerializableData } from "./kiss-serializable-data.js";


/**
 * Metadata key used to store a registered migration method.
 */
export const MIGRATE_METADATA = Symbol('MigrateMetadata');

/**
 * Registers the decorated instance method as the migration function for a
 * `KissUpgradableData` subclass.
 */
export function RegisterMigrate<This extends KissUpgradableData, F extends (this: This, from: any) => any>(method: F, context: ClassMethodDecoratorContext<This, F>) {
    // console.debug(`++++++ RegisterMigrate ${String(context.name)} ${method}`)
    const m = metadata.setFunction<F>(context, MIGRATE_METADATA, method);
    // return function (this: This, ...args: any) {
    //   return m.call(this, args);
    // }
}

/**
 * Base class for versioned JSON-backed data objects that can migrate old
 * payloads to the current protocol version.
 */
export abstract class KissUpgradableData<T = any> extends KissSerializableData {

    /**  
     * This is a version of the format. It is used to determine if the 
     * format is compatible with the current version of the software.
     * When the format is different from the current version, the migrate()
     * method decorated with @RegisterMigrate is called to migrate the data 
     * to the current version.
     */
    @InitJson()
    @Required()
    "protocol-version": number;

    constructor(src, currentVersion = KissConfig.CURRENT_VERSION, readableVersions: readonly number[] = []) {
        let transform;
        let pOrigVer = src?.['protocol-version'];
        if (src) { // See if it is possible/necessary to migrate the data
            // try to parse protocol-version to number, convert to number only if it is there
            if (typeof pOrigVer === 'string') {
                pOrigVer = src['protocol-version'] = parseFloat(src['protocol-version']);
            }
            // if protocol-version is below, pass a transform function to the KissSerializableData
            // that will transform the src before running class decorators that initialize the fields
            if (pOrigVer < currentVersion && !readableVersions.includes(pOrigVer)) {
                transform = (dis: any, src) => {
                    // try to migrate the data to the current version
                    const migrate = metadata.getFunction(dis, MIGRATE_METADATA);
                    if (migrate) {
                        src = migrate(src);
                    }
                    // if upgraded, make sure protocol-version metadata is also initialized and present
                    if (src && src['protocol-version'] !== undefined && src['protocol-version'] !== null) {
                        dis["protocol-version"] = src['protocol-version'];
                        dis[FIELD_METADATA].set('protocol-version', { initialized: true, required: true });
                    }
                    return src;
                }
            }
        }
        super(src, transform)

        // after transform was executed we can use "this" accessor to initialize KissUpgradableData fields
        if (transform) {
            this["protocol-version"] = this.src['protocol-version'];
            this[FIELD_METADATA].set('protocol-version', { initialized: true, required: true });
        }

        // If globalMigrate is defined, call it to migrate the data to the current version.
        // Called function can besynchronous. globalMigrate() allows to update the data in 
        // the database or other storage that requires ab asynchronous call.
        if (KissConfig.globalMigrate && pOrigVer !== undefined && pOrigVer < currentVersion) {
            KissConfig.globalMigrate.apply(this, [this, src]);
        }

        // if the data is not upgraded to the CURRENT_VERSION, throw an error
        if (!this.src || (this.src['protocol-version'] !== currentVersion && !readableVersions.includes(this.src['protocol-version']))) {
            throw new Error(`Unsupported protocol version: ${JSON.stringify(this.src)}`);
        }
    }

    /**
     * Migrates the data from the current version to the latest version. It is executed by OplantoFormat constructor,
     * after the link is set, therefor nothing but the link should be used in this method. This method must transform
     * the data in the link to the latest version. e.g.:
     * @RegisterMigrate
     * migrate (from: any) {
     *   switch (from['protocol-version']) {
     *     case undefined:
     *       throw new Error(`Protocol version is not defined in ${this.link}`)
     *     case 0.1:
     *       // Conversions from this.link 0.1 to 0.2 go here
     *       from['protocol-version'] = 0.2;
     *       return from;
     *     default:
     *       throw new Error(`Unsupported protocol version ${this.link['protocol-version']} for ${this.constructor?.name}`);
     *   }
     * }
     */
    // @RegisterMigrate
    // abstract migrate?<T>(from: T): T //{
    //     throw Error(`Migrating ${this?.constructor?.name} from ${from['protocol-version']} to ${KissConfig.CURRENT_VERSION} is not implemented`)
    // }
}
