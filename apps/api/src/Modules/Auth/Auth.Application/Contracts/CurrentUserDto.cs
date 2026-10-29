namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>Account details exposed by <c>GET /api/v1/auth/me</c>.</summary>
public sealed record CurrentUserDto(
    Guid Id,
    string? Email,
    bool EmailConfirmed,
    IReadOnlyList<string> Roles,
    bool HasPassword,
    IReadOnlyList<string> Providers);
