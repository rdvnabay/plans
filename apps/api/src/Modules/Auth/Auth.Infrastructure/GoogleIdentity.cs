namespace PersonalHub.Modules.Auth.Infrastructure;

public sealed record GoogleIdentity(string Subject, string Email, bool EmailVerified);
