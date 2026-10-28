using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Infrastructure.Data.Identity;
using PersonalHub.Modules.Auth.Application.Contracts;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Infrastructure;

/// <summary>Builds the token pair returned by sign-in endpoints and applies configured role grants.</summary>
public sealed class TokenFactory(
    AccessTokenIssuer accessTokens,
    RefreshTokenService refreshTokens,
    UserManager<PersonalHubUser> users,
    RoleManager<IdentityRole<Guid>> roles,
    IOptions<AuthOptions> options)
{
    private readonly AuthOptions _authOptions = options.Value;

    public async Task<TokenResponse> CreateAsync(PersonalHubUser user, CancellationToken cancellationToken)
    {
        await GrantConfiguredRolesAsync(user);
        var refresh = await refreshTokens.IssueAsync(user.Id, cancellationToken);
        return await CreateAccessAsync(user, refresh);
    }

    public async Task<TokenResponse> CreateAccessAsync(PersonalHubUser user, IssuedRefreshToken refresh)
    {
        var userRoles = await users.GetRolesAsync(user);
        return new TokenResponse(
            "Bearer",
            accessTokens.Issue(user.Id, userRoles),
            (int)accessTokens.Lifetime.TotalSeconds,
            refresh.Value,
            refresh.ExpiresAt);
    }

    /// <summary>Administrator is granted only to configured addresses whose ownership has been verified.</summary>
    private async Task GrantConfiguredRolesAsync(PersonalHubUser user)
    {
        if (!user.EmailConfirmed || user.Email is null) return;
        if (!_authOptions.AdministratorEmails.Contains(user.Email, StringComparer.OrdinalIgnoreCase)) return;
        if (await users.IsInRoleAsync(user, AuthorizationRoles.Administrator)) return;

        if (!await roles.RoleExistsAsync(AuthorizationRoles.Administrator))
            await roles.CreateAsync(new IdentityRole<Guid>(AuthorizationRoles.Administrator) { Id = Guid.NewGuid() });
        await users.AddToRoleAsync(user, AuthorizationRoles.Administrator);
    }
}
