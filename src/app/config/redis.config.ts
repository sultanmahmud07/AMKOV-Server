/* eslint-disable no-console */
import { createClient } from 'redis';
import { envVars } from './env';

export const redisClient = createClient({
    username: envVars.REDIS_USERNAME,
    password: envVars.REDIS_PASSWORD,
    socket: {
        host: envVars.REDIS_HOST,
        port: Number(envVars.REDIS_PORT),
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
redisClient.on('error', (err) => {
    if (!hasLoggedRedisError) {
        hasLoggedRedisError = true;
        console.warn('Redis Client Error:', err instanceof Error ? err.message : err);
    }
});

redisClient.on('ready', () => {
    hasLoggedRedisError = false;
});

export const connectRedis = async (): Promise<boolean> => {
    try {
        if (!redisClient.isOpen) {
            await redisClient.connect();
            console.log("Redis Connected");
        }
        return true;
    } catch (error) {
        console.warn(
            "Redis unavailable; continuing without Redis (using in-memory fallback):",
            error instanceof Error ? error.message : error
        );
        return false;
    }
}

