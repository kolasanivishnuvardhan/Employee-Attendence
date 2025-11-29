"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachCorsCredentials = exports.requireRole = exports.requireAuth = void 0;
const env_1 = require("../config/env");
const appError_1 = require("../utils/appError");
const token_1 = require("../utils/token");
const extractToken = (req) => {
    const auth = req.get('authorization');
    if (auth?.startsWith('Bearer ')) {
        return auth.slice(7);
    }
    const cookieToken = typeof req.cookies?.token === 'string' ? req.cookies.token : null;
    return cookieToken;
};
const requireAuth = (req, _res, next) => {
    const token = extractToken(req);
    if (!token) {
        throw new appError_1.AppError('Authentication required', 401);
    }
    const payload = (0, token_1.verifyToken)(token);
    req.user = payload;
    next();
};
exports.requireAuth = requireAuth;
const requireRole = (role) => {
    return (req, _res, next) => {
        if (!req.user) {
            throw new appError_1.AppError('Authentication required', 401);
        }
        if (req.user.role !== role) {
            throw new appError_1.AppError('Forbidden', 403);
        }
        next();
    };
};
exports.requireRole = requireRole;
const attachCorsCredentials = (_req, res, next) => {
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Origin', env_1.config.clientUrl);
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    next();
};
exports.attachCorsCredentials = attachCorsCredentials;
//# sourceMappingURL=auth.js.map