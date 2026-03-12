/**
 * Exercises the lightweight test runner hooks.
 */
import { beforeEach, describe, expect, it } from "../index.js";

let executedSuites = 0;

describe('beforeEach works', () => {
  let counter: number;

  beforeEach(() => {
    counter = 42;
  });

  it('should set counter before test (test 1)', () => {
    expect(counter).toBe(42);
    counter++;
  });

  it('should set counter before test (test 2)', () => {
    expect(counter).toBe(42); // Should be reset before this test
  });
});

describe('multiple describe blocks do not rerun previous suites', () => {
  it('should only execute this suite once', () => {
    expect(executedSuites).toBe(0);
    executedSuites++;
  });
});
