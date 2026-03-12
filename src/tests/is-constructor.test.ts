/**
 * Covers the constructor detection helper across common callable shapes.
 */
import { describe, expect, isConstructor, it } from "kiss-framework";

describe("isConstructor", () => {
  it("returns true for native class", () => {
    class A {}
    expect(isConstructor(A)).toBe(true);
  });

  it("returns true for ES5-style function constructor", () => {
    function B() {}
    expect(isConstructor(B)).toBe(true);
  });

  it("returns true for function with prototype methods", () => {
    function C() {}
    C.prototype.m = function () {};
    expect(isConstructor(C)).toBe(true);
  });

  it("returns true for bound constructor function", () => {
    function D() {}
    const BoundD = D.bind(null);
    expect(isConstructor(BoundD)).toBe(true);
  });

  it("returns true for built-in constructors (e.g., Date)", () => {
    expect(isConstructor(Date)).toBe(true);
  });

  it("returns false for arrow functions", () => {
    const f = () => {};
    expect(isConstructor(f)).toBe(false);
  });

  it("returns false for async functions", () => {
    const af = async () => {};
    expect(isConstructor(af)).toBe(false);
  });

  it("returns false for generator functions", () => {
    function* g() {}
    expect(isConstructor(g)).toBe(false);
  });

  it("returns false for non-function values", () => {
    expect(isConstructor(null as any)).toBe(false);
    expect(isConstructor(123 as any)).toBe(false);
    expect(isConstructor({} as any)).toBe(false);
    expect(isConstructor("not a function" as any)).toBe(false);
  });
});
