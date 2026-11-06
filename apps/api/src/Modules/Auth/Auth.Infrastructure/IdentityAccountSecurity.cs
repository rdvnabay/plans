using Microsoft.AspNetCore.Identity;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;

namespace PersonalHub.Modules.Auth.Infrastructure;

/// <summary>
/// Identity writes that change the account's security state: confirming the address, dropping the password
/// during Google linking, resetting the password and invalidating old sessions via the security stamp.
/// </summary>
public sealed class IdentityAccountSecurity(UserManager<PersonalHubUser> users) : IAccountSecurity
{
    public async Task<AccountWriteResult> MarkEmailConfirmedAsync(Guid userId, CancellationToken cancellationToken)
    {
        var user = await IdentityWriteResult.FindUserAsync(users, userId);
        if (user is null) return AccountWriteResult.Missing();

        user.EmailConfirmed = true;
        return IdentityWriteResult.From(await users.UpdateAsync(user), user.Id);
    }

    public async Task<AccountWriteResult> RemovePasswordAsync(Guid userId, CancellationToken cancellationToken)
    {
        var user = await IdentityWriteResult.FindUserAsync(users, userId);
        if (user is null) return AccountWriteResult.Missing();
        if (!await users.HasPasswordAsync(user)) return AccountWriteResult.Success(user.Id);

        return IdentityWriteResult.From(await users.RemovePasswordAsync(user), user.Id);
    }

    public async Task<AccountWriteResult> ResetPasswordAsync(Guid userId, string code, string newPassword, CancellationToken cancellationToken)
    {
        var user = await IdentityWriteResult.FindUserAsync(users, userId);
        if (user is null) return AccountWriteResult.Missing();

        return IdentityWriteResult.From(await users.ResetPasswordAsync(user, code, newPassword), user.Id);
    }

    public async Task<AccountWriteResult> RotateSecurityStampAsync(Guid userId, CancellationToken cancellationToken)
    {
        var user = await IdentityWriteResult.FindUserAsync(users, userId);
        if (user is null) return AccountWriteResult.Missing();

        return IdentityWriteResult.From(await users.UpdateSecurityStampAsync(user), user.Id);
    }

    public async Task ResetFailedAttemptsAsync(Guid userId, CancellationToken cancellationToken)
    {
        if (await IdentityWriteResult.FindUserAsync(users, userId) is { } user)
            await users.ResetAccessFailedCountAsync(user);
    }
}
