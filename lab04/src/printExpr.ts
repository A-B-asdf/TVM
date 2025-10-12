// printExpr.ts
import { Expr } from "./ast";

function precedence(e: Expr): number {
    switch (e.type) {
        case 'const':
        case 'var':
        return 3;
        case 'neg':
        return 2;
        case 'binary':
        switch (e.op) {
            case '*':
            case '/': return 1;
            case '+':
            case '-': return 0;
        }
    }
}

export function printExpr(e: Expr): string {
    switch (e.type) {
        case 'const':
            return e.value.toString();
        case 'var':
            return e.name;
        case 'neg': {
            const argStr = printExpr(e.argument);
            const argNeedsParens = precedence(e.argument) < precedence(e);
            return '-' + (argNeedsParens ? `(${argStr})` : argStr);
        }
        case 'binary': {
            const left = printExpr(e.left);
            const right = printExpr(e.right);
            const leftNeedsParens = precedence(e.left) < precedence(e);
            const rightNeedsParens =
                precedence(e.right) < precedence(e) ||
                (precedence(e.right) === precedence(e) && (e.op === '-' || e.op === '/'));

            const leftStr = leftNeedsParens ? `(${left})` : left;
            const rightStr = rightNeedsParens ? `(${right})` : right;

            return `${leftStr} ${e.op} ${rightStr}`;
        }
    }
}
