import { Expr } from "../../lab04";

export function derive(e: Expr, varName: string): Expr {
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
                    // Правило частного: (u/v)' = (u'v - uv') / v²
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

function isZero(e: Expr): boolean {
    return e.type === 'const' && e.value === 0;
}

function isOne(e: Expr): boolean {
    return e.type === 'const' && e.value === 1;
}