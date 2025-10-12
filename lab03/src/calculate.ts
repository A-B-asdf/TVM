import { MatchResult } from "ohm-js";
import grammar, { ArithmeticActionDict, ArithmeticSemantics } from "./arith.ohm-bundle";

export const arithSemantics: ArithSemantics = grammar.createSemantics() as ArithSemantics;

const arithCalc = {
    AddSub: function(left, opList, rightList) {
        let result = left.calculate(this.args.params);
        for (let i = 0; i < opList.children.length; i++) {
            const op = opList.child(i).sourceString;
            const right = rightList.child(i).calculate(this.args.params);
            if (op === '+') {
                result += right;
            } else {  // if (op === '-')
                result -= right;
            }
        }
        return result;
    },
    
    MulDiv: function(left, opList, rightList) {
        let result = left.calculate(this.args.params);
        for (let i = 0; i < opList.children.length; i++) {
            const op = opList.child(i).sourceString;
            const right = rightList.child(i).calculate(this.args.params);
            if (op === '*') {
                result *= right;
            } else {  // if (op === '/')
                if (right === 0) {
                    throw new Error("Division by zero");
                }
                result /= right;
            }
        }
        return result;
    },
    
    Unary_neg: function(_, expr) {
        return -expr.calculate(this.args.params);
    },
    
    Primary_paren: function(_, expr, __) {
        return expr.calculate(this.args.params);
    },
    
    number: function(digit, digits) {
        return parseInt(this.sourceString, 10);
    },
    
    variable: function(letter, rest) {
        const varName = this.sourceString;
        if (this.args.params && this.args.params.hasOwnProperty(varName)) {
            return this.args.params[varName];
        }
        return NaN;
    }
} satisfies ArithmeticActionDict<number | undefined>;

arithSemantics.addOperation<number>("calculate(params)", arithCalc);

export interface ArithActions {
    calculate(params: {[name:string]:number}): number;
}

export interface ArithSemantics extends ArithmeticSemantics {
    (match: MatchResult): ArithActions;
}