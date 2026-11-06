using Microsoft.AspNetCore.Identity;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;

namespace PersonalHub.Modules.Auth.Infrastructure;

/// <summary>
/// Identity-backed password verification and lockout budget. Used by login and by the flows that must not
/// send a code to a locked account.
/// </summary>
public sealed class IdentityAccountSignIn(
    UserManager<PersonalHubUser> users,
    SignInManager<PersonalHubUser> signIn,
    IPasswordHasher<PersonalHubUser> hasher) : IAccountSignIn
{
    public async Task<bool> IsLockedOutAsync(Guid userId, CancellationToken cancellationToken) =>
        await IdentityWriteResult.FindUserAsync(users, userId) is { } user && await users.IsLockedOutAsync(user);

    public async Task<PasswordCheck> CheckPasswordAsync(Guid? userId, string password, CancellationToken cancellationToken)
    {
        var user = userId is { } id ? await IdentityWriteResult.FindUserAsync(users, id) : null;
        if (user is null)
        {
            // Equalize timing with the real path so response time does not reveal whether the account exists.
            hasher.VerifyHashedPassword(DummyUser, DummyHash.Value, password);
            return PasswordCheck.Invalid;
        }

        var result = await signIn.CheckPasswordSignInAsync(user, password, lockoutOnFailure: true);
        if (result.IsLockedOut) return PasswordCheck.LockedOut;
        return result.Succeeded ? PasswordCheck.Success : PasswordCheck.Invalid;
    }

    private static readonly PersonalHubUser DummyUser = new();
    private static readonly Lazy<string> DummyHash = new(() =>
        new PasswordHasher<PersonalHubUser>().HashPassword(DummyUser, Guid.NewGuid().ToString("N")));
}
