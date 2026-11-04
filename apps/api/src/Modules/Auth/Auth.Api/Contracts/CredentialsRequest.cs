namespace PersonalHub.Modules.Auth.Api.Contracts;

internal sealed record CredentialsRequest(string? Email, string? Password);
