"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDb = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const env_1 = require("./env");
const connectDb = async () => {
    mongoose_1.default.set('strictQuery', true);
    return mongoose_1.default.connect(env_1.config.mongoUri);
};
exports.connectDb = connectDb;
//# sourceMappingURL=db.js.map