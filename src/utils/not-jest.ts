import { colors } from './colors.js';

type TestFn = () => void | Promise<void>;

interface Test {
  name: string;
  fn: TestFn;
}

let currentDescribe = '';
const tests: Record<string, Test[]> = {};
const beforeEachFns: Record<string, TestFn> = {};
let testRunQueue = Promise.resolve();

async function runSuite(describeName: string) {
  console.log(`\n${colors.yellow(describeName)}`);
  const beforeEachFn = beforeEachFns[describeName];
  for (const test of tests[describeName]) {
    try {
      if (beforeEachFn) await beforeEachFn();
      await test.fn();
      console.log(colors.green('    ✓ ') + test.name);
    } catch (error) {
      console.error(colors.red('    ✗ ') + test.name);
      console.error(colors.red((error as any).toString()));
    }
  }
}

/**
 * Defines a test suite and executes its registered tests immediately.
 */
export function describe(name: string, fn: () => void) {
  currentDescribe = name;
  tests[currentDescribe] = [];
  // beforeEachFns[currentDescribe] = undefined;
  fn();
  const describeName = currentDescribe;
  currentDescribe = '';
  testRunQueue = testRunQueue.then(() => runSuite(describeName));
}

/**
 * Registers a setup callback for the current suite.
 */
export function beforeEach(fn: TestFn) {
  if (!currentDescribe) {
    throw new Error('beforeEach must be called within a describe block');
  }
  beforeEachFns[currentDescribe] = fn;
}

/**
 * Registers a test case in the current suite.
 */
export function it(name: string, fn: TestFn) {
  if (!currentDescribe) {
    throw new Error('it must be called within a describe block');
  }
  tests[currentDescribe].push({ name, fn });
}

/**
 * Alias for `it`.
 */
export const test = it

/**
 * Executes all registered test suites using the in-memory runner.
 */
export async function runTests() {
  await testRunQueue;
}



/**
 * Creates a minimal expectation API for the local test runner.
 */
export function expect(actual: any) {
  return {
    toBe(expected: any) {
      if (actual !== expected) {
        throw new Error(colors.red(`Expected ${actual} to be ${expected}`));
      }
    },
    toEqual(expected: any) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(colors.red(`Expected ${JSON.stringify(actual)} to equal ${JSON.stringify(expected)}`));
      }
    },
    toBeInstanceOf(expected: any) {
      if (!(actual instanceof expected)) {
        throw new Error(colors.red(`Expected ${actual} to be instance of ${expected}`));
      }
    },
    toBeGreaterThan(expected: any) {
      if (actual <= expected) {
        throw new Error(colors.red(`Expected ${actual} to be greater than ${expected}`));
      }
    },
    toBeLessThan(expected: any) {
      if (actual >= expected) {
        throw new Error(colors.red(`Expected ${actual} to be less than ${expected}`));
      }
    },
    toBeDefined() {
      if (actual === undefined) {
        throw new Error(colors.red(`Expected ${actual} to be defined`));
      }
    },
    toContain(expected: any) {
      if (!actual.includes(expected)) {
        throw new Error(colors.red(`Expected ${actual} to contain ${expected}`));
      }
    },
    // not(obj): typeof expect {
    //   return new Proxy(obj, {
    //     get(target, prop, receiver) {
    //       if (typeof target[prop] === 'function') {
    //         return function (this: any, ...args: any[]) {
    //           try {
    //             target[prop].apply(this, args);
    //           } catch (e) {
    //             return; // If the original function throws, this is the expected behavior
    //           }
    //           throw new Error(`Expected not ${String(prop)}`);
    //         };
    //       }
    //       return target[prop];
    //     },
    //   });
    // },
    toBeUndefined() {
      if (actual !== undefined) {
        throw new Error(colors.red(`Expected ${actual} to be undefined`));
      }
    },
    // toThrow() {
    //   if (typeof actual !== 'function') {
    //     throw new Error(colors.red(`Expected ${actual} to be a function`));
    //   }
    //   try {
    //     actual();
    //   } catch (e) {
    //     return;
    //   }
    //   throw new Error(colors.red(`Expected ${actual} to throw`));
    // }
  };
}
