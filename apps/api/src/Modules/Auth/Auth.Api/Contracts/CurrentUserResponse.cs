using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Api.Contracts;

/// <summary>Response of <c>GET /api/v1/auth/me</c>; the HTTP shape is owned here, not by the use case.</summary>
internal sealed record CurrentUserResponse(
    Guid Id,
    string? Email,
    bool EmailConfirmed,
    IReadOnlyList<string> Roles,
    bool HasPassword,
    IReadOnlyList<string> Providers)
{
    internal static CurrentUserResponse From(CurrentUserDto profile) =>
        new(profile.Id, profile.Email, profile.EmailConfirmed, profile.Roles, profile.HasPassword, profile.Providers);
}
