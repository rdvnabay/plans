namespace PersonalHub.Modules.Auth.Api.Contracts;

public sealed record CredentialsRequest(string? Email, string? Password);
