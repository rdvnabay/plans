namespace PersonalHub.Modules.Auth.Api.Contracts;

public sealed record ResetPasswordRequest(string? Email, string? Code, string? NewPassword);
