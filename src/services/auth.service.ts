
import { authClient } from "@/lib/auth-client";
import type {
  LoginInput,
  RegisterInput,
} from "../types/auth.type";

export const authService = {
  async register(input: RegisterInput) {
    return authClient.signUp.email({
      name: input.name,
      email: input.email,
      password: input.password,
    });
  },

  async login(input: LoginInput) {
    return authClient.signIn.email({
      email: input.email,
      password: input.password,
    });
  },

  async logout() {
    return authClient.signOut();
  },

  async getSession() {
    return authClient.getSession();
  },
};
