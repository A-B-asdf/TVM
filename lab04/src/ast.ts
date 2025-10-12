export type Expr =
    | Const
    | Variable
    | Binary
    | Negation;

export interface Const {
    type: 'const';
    value: number;
}

export interface Variable {
    type: 'var';
    name: string;
}

export interface Binary {
    type: 'binary';
    op: '+' | '-' | '*' | '/';
    left: Expr;
    right: Expr;
}

export interface Negation {
    type: 'neg';
    argument: Expr;
}
