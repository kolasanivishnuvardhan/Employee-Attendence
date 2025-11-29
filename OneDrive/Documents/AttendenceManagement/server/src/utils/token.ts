import jwt, { type Secret } from 'jsonwebtoken';
import type { StringValue } from 'ms';
import { config } from '../config/env';

export interface TokenPayload {
  id: string;
  role: 'employee' | 'manager';
  employeeId: string;
  department?: string | undefined;
}

const jwtSecret: Secret = config.jwtSecret;
const jwtExpiresIn: StringValue | number = config.jwtExpiresIn as StringValue | number;

export const signToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, jwtSecret) as TokenPayload;
};
