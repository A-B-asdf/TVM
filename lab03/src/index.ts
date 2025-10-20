import { MatchResult } from "ohm-js";
import grammar from "./arith.ohm-bundle";
import { arithSemantics } from "./calculate";

export const arithGrammar = grammar;
export { ArithmeticActionDict, ArithmeticSemantics } from './arith.ohm-bundle';

export function evaluate(content: string, params?: {[name:string]:number}): number {
    return calculate(parse(content), params ?? {});
}

export class SyntaxError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "SyntaxError";
    }
}

export class DivBy0Error extends Error {
    constructor(message: string) {
        super(message);
        this.name = "Division by zero";
    }
}

export function parse(content: string): MatchResult {
    const match = grammar.match(content);
    if (match.failed()) {
        throw new SyntaxError(match.message ?? 'Syntax error');
    }
    return match;
}

function calculate(expression: MatchResult, params: {[name:string]: number}): number {
    try {
        return arithSemantics(expression).calculate(params);
    } catch (e) {
        if (e instanceof Error && e.message === "Division by zero") {
            throw e;
        }
        return NaN;
    }
}