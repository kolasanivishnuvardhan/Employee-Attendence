"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const appError_1 = require("../utils/appError");
const isZodError = (error) => error instanceof zod_1.ZodError;
const isAppError = (error) => error instanceof appError_1.AppError;
const formatZodIssues = (error) => error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }));
const handler = (err, _req, res, _next) => {
    if (isZodError(err)) {
        const issues = formatZodIssues(err);
        return res.status(400).json({
            message: 'Validation failed',
            issues,
        });
    }
    if (isAppError(err)) {
        return res.status(err.statusCode).json({ message: err.message, details: err.details });
    }
    console.error(err);
    const statusCandidate = err?.status;
    const status = typeof statusCandidate === 'number' ? statusCandidate : 500;
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    res.status(status).json({ message });
};
exports.errorHandler = handler;
//# sourceMappingURL=errorHandler.js.map