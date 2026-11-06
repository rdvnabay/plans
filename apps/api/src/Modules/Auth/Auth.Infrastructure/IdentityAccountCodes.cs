using Microsoft.AspNetCore.Identity;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;

namespace PersonalHub.Modules.Auth.Infrastructure;

/// <summary>
/// Identity codes are TOTP values bound to the account's security stamp: they expire within minutes and die
/// as soon as the password changes. Verifying also spends the lockout budget, because a wrong code is a
/// failed access attempt.
/// </summary>
public sealed class IdentityAccountCodes(UserManager<PersonalHubUser> users) : IAccountCodes
{
    public async Task<string?> CreateEmailConfirmationCodeAsync(Guid userId, CancellationToken cancellationToken) =>
        await IdentityWriteResult.FindUserAsync(users, userId) is { } user
            ? await users.GenerateEmailConfirmationTokenAsync(user)
            : null;

    public async Task<string?> CreatePasswordResetCodeAsync(Guid userId, CancellationToken cancellationToken) =>
        await IdentityWriteResult.FindUserAsync(users, userId) is { } user
            ? await users.GeneratePasswordResetTokenAsync(user)
            : null;

    public async Task<CodeCheck> VerifyEmailConfirmationCodeAsync(Guid userId, string code, CancellationToken cancellationToken) =>
        await VerifyAsync(userId, users.Options.Tokens.EmailConfirmationTokenProvider, UserManager<PersonalHubUser>.ConfirmEmailTokenPurpose, code);

    public async Task<CodeCheck> VerifyPasswordResetCodeAsync(Guid userId, string code, CancellationToken cancellationToken) =>
        await VerifyAsync(userId, users.Options.Tokens.PasswordResetTokenProvider, UserManager<PersonalHubUser>.ResetPasswordTokenPurpose, code);

    private async Task<CodeCheck> VerifyAsync(Guid userId, string provider, string purpose, string code)
    {
        var user = await IdentityWriteResult.FindUserAsync(users, userId);
        if (user is null) return CodeCheck.Invalid;
        if (await users.IsLockedOutAsync(user)) return CodeCheck.LockedOut;

        if (await users.VerifyUserTokenAsync(user, provider, purpose, code)) return CodeCheck.Valid;

        await users.AccessFailedAsync(user);
        return CodeCheck.Invalid;
    }
}
