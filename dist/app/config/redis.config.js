"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRedis = exports.redisClient = void 0;
/* eslint-disable no-console */
const redis_1 = require("redis");
const env_1 = require("./env");
exports.redisClient = (0, redis_1.createClient)({
    username: env_1.envVars.REDIS_USERNAME,
    password: env_1.envVars.REDIS_PASSWORD,
    socket: {
        host: env_1.envVars.REDIS_HOST,
        port: Number(env_1.envVars.REDIS_PORT),
        connectTimeout: 5000,
        reconnectStrategy: (retries) => {
            if (retries >= 2) {
                return new Error('Redis connection retries exhausted');
            }
            return Math.min(retries * 500, 1000);
        }
    }
});
let hasLoggedRedisError = false;
exports.redisClient.on('error', (err) => {
    if (!hasLoggedRedisError) {
        hasLoggedRedisError = true;
        console.warn('Redis Client Error:', err instanceof Error ? err.message : err);
    }
});
exports.redisClient.on('ready', () => {
    hasLoggedRedisError = false;
});
const connectRedis = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!exports.redisClient.isOpen) {
            yield exports.redisClient.connect();
            console.log("Redis Connected");
        }
        return true;
    }
    catch (error) {
        console.warn("Redis unavailable; continuing without Redis (using in-memory fallback):", error instanceof Error ? error.message : error);
        return false;
    }
});
exports.connectRedis = connectRedis;
