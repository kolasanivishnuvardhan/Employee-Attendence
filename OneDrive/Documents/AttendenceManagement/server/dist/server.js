"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const db_1 = require("./config/db");
const env_1 = require("./config/env");
const ensureDefaultManager_1 = require("./utils/ensureDefaultManager");
const start = async () => {
    try {
        await (0, db_1.connectDb)();
        await (0, ensureDefaultManager_1.ensureDefaultManager)();
        app_1.app.listen(env_1.config.port, () => {
            console.log(`Server listening on port ${env_1.config.port}`);
        });
    }
    catch (error) {
        console.error('Failed to start server', error);
        process.exit(1);
    }
};
void start();
//# sourceMappingURL=server.js.map