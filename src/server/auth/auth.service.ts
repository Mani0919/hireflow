import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/server/errors/api-error";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResendOtpInput,
  VerifyOtpInput,
} from "./auth.types";
import { comparePassword, hashPassword } from "./password";

function jwtSecret() {
  const secret = process.env.JWT_SECRET ?? process.env.Secret_key;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return secret;
}

function createToken(user: { id: number; email: string; role: string }) {
  return jwt.sign(
    { email: user.email, role: user.role },
    jwtSecret(),
    { subject: String(user.id), expiresIn: "1h" },
  );
}

function withoutPassword<T extends { password: string }>(user: T) {
  return Object.fromEntries(
    Object.entries(user).filter(([key]) => key !== "password"),
  ) as Omit<T, "password">;
}

export async function register(input: RegisterInput) {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existingUser?.isVerified) {
    throw new ApiError(409, "User already exists");
  }

  const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  const hashedPassword = await hashPassword(input.password);
  const user = existingUser
    ? await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        otp: {
          upsert: {
            create: { code: otpCode, expiresAt },
            update: { code: otpCode, expiresAt },
          },
        },
      },
      include: { otp: true },
    })
    : await prisma.user.create({
      data: {
        ...input,
        password: hashedPassword,
        isActive: false,
        isVerified: false,
        otp: { create: { code: otpCode, expiresAt } },
      },
      include: { otp: true },
    });

  const safeUser = withoutPassword(user);
  if (process.env.NODE_ENV === "production") {
    return { ...safeUser, otp: undefined };
  }
  return safeUser;
}

export async function login(input: LoginInput) {
  console.log("fcm",input.fcmToken)
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new ApiError(401, "User not foun");
  }
  const isPasswordValid = await comparePassword(
    input.password,
    user.password
  );
  if (!isPasswordValid) {
    throw new ApiError(
      400,
      "Invalid password"
    );
  }
  if (!user.isActive) throw new ApiError(403, "Verify your email before logging in");

  await prisma.user.update({
    where: {
      id: user.id
    }, data: {
      fcmToken: input.fcmToken
    }
  })

  return { user: withoutPassword(user), token: createToken(user) };
}

export async function verifyOtp(input: VerifyOtpInput) {
  const user = await prisma.user.findFirst({
    where: {
      email: input.email,
      isVerified: false,
      otp: { code: input.otp, expiresAt: { gt: new Date() } },
    },
  });
  if (!user) throw new ApiError(400, "Invalid or expired OTP");

  const verifiedUser = await prisma.$transaction(async (tx) => {
    await tx.oTP.deleteMany({ where: { userId: user.id } });
    return tx.user.update({
      where: { id: user.id },
      data: { isActive: true, isVerified: true },
    });
  });

  return {
    user: withoutPassword(verifiedUser),
    token: createToken(verifiedUser),
  };
}

export async function resendOTP(input: ResendOtpInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) throw new ApiError(404, "User not found");
  if (user.isVerified) throw new ApiError(409, "User is already verified");

  const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.oTP.upsert({
    where: { userId: user.id },
    create: { userId: user.id, code: otpCode, expiresAt },
    update: { code: otpCode, expiresAt },
  });

  return {
    message: "OTP resent successfully",
    expiresAt,
    ...(process.env.NODE_ENV !== "production" && { otp: otpCode }),
  };
}



export async function forgotPassword(input: ForgotPasswordInput) {
  const user = await prisma.user.findUnique({
    where: {
      email: input.email
    }
  })
  if (!user) throw new ApiError(404, "User not found");


  const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.oTP.upsert({
    where: { userId: user.id },
    create: { userId: user.id, code: otpCode, expiresAt: expiresAt },
    update: { code: otpCode, expiresAt: expiresAt }
  })

  return {
    message: "OTP resent successfully",
    expiresAt,
    ...(process.env.NODE_ENV !== "production" && { otp: otpCode }),
  };
}

export async function forgotPasswordVerifyOTP(input: VerifyOtpInput) {
  const user = await prisma.user.findFirst({
    where: {
      email: input.email,
      isVerified: true,
      otp: { code: input.otp, expiresAt: { gt: new Date() } },
    },
  });
  if (!user) throw new ApiError(400, "Invalid or expired OTP");

  const verifiedUser = await prisma.$transaction(async (tx) => {
    await tx.oTP.deleteMany({ where: { userId: user.id } })
    return tx.user.update({
      where: { id: user.id },
      data: { isActive: true, isVerified: true }
    })
  })

  return {
    token: createToken(verifiedUser)
  }
}


export async function changePassword(userId: number, input: ChangePasswordInput) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId
    }
  })

  if (!user) {
    throw new ApiError(400, "user not found")
  }

  const hashedpassword = await hashPassword(input.password)
  await prisma.user.update({
    where: {
      id: userId
    },
    data: {
      password: hashedpassword
    }
  })
  return {
    message: "password updated"
  }
}
