import axiosInstance from "@/app/lib/axios";
import {
  AuthUser,
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
  RegisterResponse,
} from "@/types/auth";

export const registerUser = async (
  userData: RegisterCredentials,
): Promise<RegisterResponse> => {
  const response = await axiosInstance.post<RegisterResponse>(
    "/api/users/register",
    userData,
  );

  return response.data;
};

export const loginUser = async (
  credentials: LoginCredentials,
): Promise<LoginResponse> => {
  const response = await axiosInstance.post<LoginResponse>(
    "/api/users/login",
    credentials,
  );

  return response.data;
};

export const getUserProfile = async (): Promise<AuthUser> => {
  const response = await axiosInstance.get<{
    success: boolean;
    data: AuthUser;
  }>("/api/users/profile");

  return response.data.data;
};
export const logoutUser = async (): Promise<void> => {
  await axiosInstance.post("/api/users/logout");
};
