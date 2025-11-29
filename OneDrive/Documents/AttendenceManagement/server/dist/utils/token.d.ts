export interface TokenPayload {
    id: string;
    role: 'employee' | 'manager';
    employeeId: string;
    department?: string | undefined;
}
export declare const signToken: (payload: TokenPayload) => string;
export declare const verifyToken: (token: string) => TokenPayload;
//# sourceMappingURL=token.d.ts.map