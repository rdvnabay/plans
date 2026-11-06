using Microsoft.AspNetCore.Identity;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;

namespace PersonalHub.Modules.Auth.Infrastructure;

/// <summary>
/// ASP.NET Core Identity implementation of <see cref="IAccountStore"/>: account rows, their creation and the
/// Google login link. This is one of the few places the auth module touches <c>UserManager</c>.
/// </summary>
public sealed class IdentityAccountStore(UserManager<PersonalHubUser> users) : IAccountStore
{
    public async Task<AccountContact?> FindByEmailAsync(string email, CancellationToken cancellationToken) =>
        await users.FindByEmailAsync(email) is { } user ? Contact(user) : null;

    public async Task<AccountContact?> FindByIdAsync(Guid userId, CancellationToken cancellationToken) =>
        await IdentityWriteResult.FindUserAsync(users, userId) is { } user ? Contact(user) : null;

    public async Task<Guid?> FindIdByLoginAsync(string provider, string subject, CancellationToken cancellationToken) =>
        (await users.FindByLoginAsync(provider, subject))?.Id;

    public async Task<AccountWriteResult> CreateWithPasswordAsync(string email, string password, CancellationToken cancellationToken)
    {
        var user = new PersonalHubUser { Id = Guid.NewGuid(), UserName = email, Email = email };
        return IdentityWriteResult.From(await users.CreateAsync(user, password), user.Id);
    }

    public async Task<AccountWriteResult> CreateExternalAsync(string email, CancellationToken cancellationToken)
    {
        var user = new PersonalHubUser { Id = Guid.NewGuid(), UserName = email, Email = email, EmailConfirmed = true };
        return IdentityWriteResult.From(await users.CreateAsync(user), user.Id);
    }

    public async Task<AccountWriteResult> AddLoginAsync(Guid userId, string provider, string subject, CancellationToken cancellationToken)
    {
        var user = await IdentityWriteResult.FindUserAsync(users, userId);
        if (user is null) return AccountWriteResult.Missing();

        return IdentityWriteResult.From(await users.AddLoginAsync(user, new UserLoginInfo(provider, subject, provider)), user.Id);
    }

    public async Task<CurrentUserDto?> GetProfileAsync(Guid userId, CancellationToken cancellationToken)
    {
        var user = await IdentityWriteResult.FindUserAsync(users, userId);
        if (user is null) return null;

        var roles = await users.GetRolesAsync(user);
        var logins = await users.GetLoginsAsync(user);
        var providers = logins.Select(login => login.LoginProvider.ToLowerInvariant()).ToList();
        var hasPassword = await users.HasPasswordAsync(user);
        if (hasPassword) providers.Insert(0, "password");

        return new CurrentUserDto(user.Id, user.Email, user.EmailConfirmed, roles.ToList(), hasPassword, providers);
    }

    private static AccountContact Contact(PersonalHubUser user) => new(user.Id, user.Email, user.EmailConfirmed);
}
