const configuredBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

export const apiBaseUrl = configuredBaseUrl?.replace(/\/$/, "");
