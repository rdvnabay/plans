namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>Verified identity behind a Google ID token.</summary>
public sealed record GoogleIdentity(string Subject, string Email, bool EmailVerified);
