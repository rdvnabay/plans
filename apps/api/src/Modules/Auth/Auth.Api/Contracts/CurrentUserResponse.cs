namespace PersonalHub.Modules.Auth.Api.Contracts;

internal sealed record CurrentUserResponse(Guid Id, string? Email, bool EmailConfirmed, IReadOnlyList<string> Roles, bool HasPassword, IReadOnlyList<string> Providers);
