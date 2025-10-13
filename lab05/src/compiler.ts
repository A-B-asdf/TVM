import { c as C, Op, I32 } from "../../wasm";
import { Expr } from "../../lab04/src/ast";
import { buildOneFunctionModule, Fn } from "./emitHelper";

const { i32, get_local } = C;
    
export function getVariables(e: Expr): string[] {
    const variables = new Set<string>();

    function collectVars(expr: Expr) {
        switch (expr.type) {
            case 'var':
                variables.add(expr.name);
                break;
            case 'neg':
                collectVars(expr.argument);
                break;
            case 'binary':
                collectVars(expr.left);
                collectVars(expr.right);
                break;
        }
    }

    collectVars(e);
    return Array.from(variables).sort();
}

export async function buildFunction(e: Expr, variables: string[]): Promise<Fn<number>> {
    let expr = wasm(e, variables);
    return await buildOneFunctionModule("test", variables.length, [expr]);
}

function wasm(e: Expr, args: string[]): Op<I32> {
    switch (e.type) {
        case 'const':
            return i32.const(e.value);

        case 'var': {
            const index = args.indexOf(e.name);
            if (index === -1) {
                throw new WebAssembly.RuntimeError();
            }
            return get_local(i32, index);
        }

        case 'neg': {
            const arg = wasm(e.argument, args);
            return i32.sub(i32.const(0), arg);
        }

        case 'binary': {
            const left = wasm(e.left, args);
            const right = wasm(e.right, args);
            switch (e.op) {
                case '+': return i32.add(left, right);
                case '-': return i32.sub(left, right);
                case '*': return i32.mul(left, right);
                case '/': return i32.div_s(left, right);
                default:
                    throw new SyntaxError(`Unsupported operator: ${e.op}`);
            }
        }

        default:
            throw new SyntaxError(`Unknown expression type`);
    }
}