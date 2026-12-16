import { apiClient } from "./api";

export interface PasswordRecoveryRequest {
  username: string;
  email: string;
  zipCode: string;
  password: string;
}

export type PasswordRecoveryResult = "success" | "invalid" | "rate-limited";

export async function recoverPassword(
  request: PasswordRecoveryRequest,
): Promise<PasswordRecoveryResult> {
  const response = await apiClient.post(
    "/auth/forgot-password",
    request,
    { validateStatus: (status) => status < 500 },
  );

  if (response.status === 204) return "success";
  if (response.status === 401) return "invalid";
  if (response.status === 429) return "rate-limited";

  throw new Error(`Unexpected password recovery response: ${response.status}`);
}
