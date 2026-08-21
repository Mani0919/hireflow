export type UserRole = "ADMIN" | "RECRUITER" | "CANDIDATE";

export type AuthUser = {
  userId: number;
  email: string;
  role: UserRole;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

export type LoginInput = {
  email: string;
  password: string;
  fcm_token?: string;
};

export type VerifyOtpInput = {
  email: string;
  otp: string;
};

export type ResendOtpInput = {
  email: string;
};

export type ForgotPasswordInput = {
  email: string;
};

export type ChangePasswordInput = {
  password: string;
};
