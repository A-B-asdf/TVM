import { MatchResult } from 'ohm-js';
import { arithGrammar, ArithmeticActionDict, ArithmeticSemantics, SyntaxError } from '../../lab03';
import { Expr } from './ast';

export const getExprAst: ArithmeticActionDict<Expr> = {
    AddSub: function (left, opList, rightList) {
        let result = left.parse();
        for (let i = 0; i < opList.children.length; i++) {
            const op = opList.child(i).sourceString as '+' | '-';
            const right = rightList.child(i).parse();
            result = {
                type: 'binary',
                op,
                left: result,
                right,
            };
        }
        return result;
    },

    MulDiv: function (left, opList, rightList) {
        let result = left.parse();
        for (let i = 0; i < opList.children.length; i++) {
            const op = opList.child(i).sourceString as '*' | '/';
            const right = rightList.child(i).parse();
            result = {
                type: 'binary',
                op,
                left: result,
                right,
            };
        }
        return result;
    },

    Unary_neg: function (_minus, expr) {
        return {
            type: 'neg',
            argument: expr.parse(),
        };
    },

    Primary_paren: function (_l, expr, _r) {
        return expr.parse();
    },

    number: function (digit, digits) {
        return {
            type: 'const',
            value: parseInt(this.sourceString, 10),
        };
    },

    variable: function (letter, rest) {
        return {
            type: 'var',
            name: this.sourceString,
        };
    },
};

export const semantics = arithGrammar.createSemantics();
semantics.addOperation('parse()', getExprAst);

export interface ArithSemanticsExt extends ArithmeticSemantics {
    (match: MatchResult): ArithActionsExt;
}

export interface ArithActionsExt {
    parse(): Expr;
}

export function parseExpr(source: string): Expr {
    const match = arithGrammar.match(source);
    if (match.failed()) {
        throw new SyntaxError(match.message ?? '');
    }
    return semantics(match).parse();
}
