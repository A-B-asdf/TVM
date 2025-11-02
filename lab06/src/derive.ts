import { Expr } from "../../lab04";

export function derive(e: Expr, varName: string): Expr {
    const derived = deriveRaw(e, varName);
    return simplify(derived);
}

export function deriveRaw(e: Expr, varName: string): Expr {
    switch (e.type) {
        case 'const':
            return { type: 'const', value: 0 };
            
        case 'var':
            return { type: 'const', value: e.name === varName ? 1 : 0 };
            
        case 'neg':
            return { type: 'neg', argument: derive(e.argument, varName) };
            
        case 'binary':
            const left = e.left;
            const right = e.right;
            const leftDerived = derive(left, varName);
            const rightDerived = derive(right, varName);
            
            switch (e.op) {
                case '+':
                    return {
                        type: 'binary',
                        op: '+',
                        left: leftDerived,
                        right: rightDerived
                    };
                    
                case '-':
                    return {
                        type: 'binary',
                        op: '-',
                        left: leftDerived,
                        right: rightDerived
                    };
                    
                case '*':
                    // Правило произведения: (uv)' = u'v + uv'
                    return {
                        type: 'binary',
                        op: '+',
                        left: {
                            type: 'binary',
                            op: '*',
                            left: leftDerived,
                            right: right
                        },
                        right: {
                            type: 'binary',
                            op: '*',
                            left: left,
                            right: rightDerived
                        }
                    };
                    
                case '/':
                    // (u/v)' = (u'v - uv') / v^2
                    return {
                        type: 'binary',
                        op: '/',
                        left: {
                            type: 'binary',
                            op: '-',
                            left: {
                                type: 'binary',
                                op: '*',
                                left: leftDerived,
                                right: right
                            },
                            right: {
                                type: 'binary',
                                op: '*',
                                left: left,
                                right: rightDerived
                            }
                        },
                        right: {
                            type: 'binary',
                            op: '*',
                            left: right,
                            right: right
                        }
                    };
            }
    }
}

function simplify(e: Expr): Expr {
    switch (e.type) {            
        case 'binary':
            const left = simplify(e.left);
            const right = simplify(e.right);
            
            switch (e.op) {
                    
                case '*':
                    // x * 0 = 0 * x = 0
                    if (isZero(left) || isZero(right)) {
                        return { type: 'const', value: 0 };
                    }
                    
                    // x * 1 = 1 * x = x
                    if (isOne(left)) return right;
                    if (isOne(right)) return left;
                    
                    // Если оба операнда константы, вычисляем значение
                    if (left.type === 'const' && right.type === 'const') {
                        return { type: 'const', value: left.value * right.value };
                    }
                    
                    return { type: 'binary', op: '*', left, right };
                    
                case '/':
                    // x / 1 = x
                    if (isOne(right)) return left;
                    
                    // 0 / x = 0
                    if (isZero(left)) {
                        return { type: 'const', value: 0 };
                    }
                    
                    // Если оба операнда константы, вычисляем значение
                    if (left.type === 'const' && right.type === 'const') {
                        // Проверка деления на ноль
                        if (right.value === 0) {
                            throw new Error("Division by zero");
                        }
                        return { type: 'const', value: left.value / right.value };
                    }
                    
                    return { type: 'binary', op: '/', left, right };
                case '+':
                    // x + 0 = 0 + x = x
                    if (isZero(left)) return right;
                    if (isZero(right)) return left;
                    
                    // Если оба операнда константы, вычисляем значение
                    if (left.type === 'const' && right.type === 'const') {
                        return { type: 'const', value: left.value + right.value };
                    }
                    
                    return { type: 'binary', op: '+', left, right };
                    
                case '-':
                    // x - 0 = x
                    if (isZero(right)) return left;
                    
                    // 0 - x = -x
                    if (isZero(left)) {
                        return { type: 'neg', argument: right };
                    }
                    
                    // Если оба операнда константы, вычисляем значение
                    if (left.type === 'const' && right.type === 'const') {
                        return { type: 'const', value: left.value - right.value };
                    }
                    
                    return { type: 'binary', op: '-', left, right };
            }
            
        case 'neg':
            const simplifiedArg = simplify(e.argument);
            
            // --x = x
            if (simplifiedArg.type === 'neg') {
                return simplifiedArg.argument;
            }
            
            // calculate const
            if (simplifiedArg.type === 'const') {
                return simplify({ type: 'const', value: -simplifiedArg.value });  // another simplify for case -0
            }
            
            return { type: 'neg', argument: simplifiedArg };

        case 'var':
            return e;
        case 'const':
            if (e.value === 0) {  // костыль для -0
                return { type: 'const', value: 0 };
            }
            return e;
    }
}

function isZero(e: Expr): boolean {
    return e.type === 'const' && e.value === 0;
}

function isOne(e: Expr): boolean {
    return e.type === 'const' && e.value === 1;
}