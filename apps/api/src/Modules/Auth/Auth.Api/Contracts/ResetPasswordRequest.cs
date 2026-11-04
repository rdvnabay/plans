namespace PersonalHub.Modules.Auth.Api.Contracts;

internal sealed record ResetPasswordRequest(string? Email, string? Code, string? NewPassword);
