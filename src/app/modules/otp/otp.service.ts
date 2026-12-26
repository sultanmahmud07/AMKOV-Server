import crypto from "crypto";
import { redisClient } from "../../config/redis.config";
import AppError from "../../errorHelpers/AppError";
import { sendEmail } from "../../utils/sendEmail";
import { User } from "../user/user.model";
const OTP_EXPIRATION = 2 * 60 // 2minute

const memoryOtpStore = new Map<string, { otp: string; expiresAt: number }>();

const setOtp = async (key: string, otp: string) => {
    if (redisClient.isReady) {
        await redisClient.set(key, otp, {
            expiration: {
                type: "EX",
                value: OTP_EXPIRATION
            }
        });
        return;
    }

    memoryOtpStore.set(key, {
        otp,
        expiresAt: Date.now() + OTP_EXPIRATION * 1000
    });
};

const getOtp = async (key: string): Promise<string | null> => {
    if (redisClient.isReady) {
        return await redisClient.get(key);
    }

    const entry = memoryOtpStore.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
        memoryOtpStore.delete(key);
        return null;
    }
    return entry.otp;
};

const deleteOtp = async (key: string) => {
    if (redisClient.isReady) {
        await redisClient.del([key]);
        return;
    }
    memoryOtpStore.delete(key);
};

const generateOtp = (length = 6) => {
    //6 digit otp
    const otp = crypto.randomInt(10 ** (length - 1), 10 ** length).toString()

    // 10 ** 5 => 10 * 10 *10 *10 *10 * 10 => 1000000

    return otp
}

const sendOTP = async (email: string, name: string) => {

    const user = await User.findOne({ email })

    if (!user) {
        throw new AppError(404, "User not found")
    }

    if (user.isVerified) {
        throw new AppError(401, "You are already verified")
    }
    const otp = generateOtp();

    const redisKey = `otp:${email}`

    await setOtp(redisKey, otp);

    await sendEmail({
        to: email,
        subject: "Your OTP Code",
        templateName: "otp",
        templateData: {
            name: name,
            otp: otp
        }
    })
};

const verifyOTP = async (email: string, otp: string) => {
    const user = await User.findOne({ email })

    if (!user) {
        throw new AppError(404, "User not found")
    }

    if (user.isVerified) {
        throw new AppError(401, "You are already verified")
    }

    const redisKey = `otp:${email}`

    const savedOtp = await getOtp(redisKey);

    if (!savedOtp) {
        throw new AppError(401, "Invalid OTP");
    }

    if (savedOtp !== otp) {
        throw new AppError(401, "Invalid OTP");
    }


    await Promise.all([
        User.updateOne({ email }, { isVerified: true }, { runValidators: true }),
        deleteOtp(redisKey)
    ])

};

export const OTPService = {
    sendOTP,
    verifyOTP
}
