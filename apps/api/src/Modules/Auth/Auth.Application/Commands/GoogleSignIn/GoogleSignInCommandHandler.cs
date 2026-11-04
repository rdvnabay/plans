using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.GoogleSignIn;

/// <summary>
/// Links the verified Google identity to an account, creating or taking it over when needed. Error messages
/// stay generic so they do not reveal which accounts exist.
/// </summary>
public sealed class GoogleSignInCommandHandler
{
    private readonly IGoogleIdTokenValidator _validator;
    private readonly IAccountStore _accounts;
    private readonly IAccountSecurity _security;
    private readonly IRefreshTokenStore _refreshTokens;
    private readonly IAuthTokens _tokens;

    internal GoogleSignInCommandHandler(
        IGoogleIdTokenValidator validator,
        IAccountStore accounts,
        IAccountSecurity security,
        IRefreshTokenStore refreshTokens,
        IAuthTokens tokens)
    {
        _validator = validator;
        _accounts = accounts;
        _security = security;
        _refreshTokens = refreshTokens;
        _tokens = tokens;
    }

    public async Task<TokenResponse> HandleAsync(GoogleSignInCommand command, CancellationToken cancellationToken = default)
    {
        if (!command.GoogleEnabled) throw new UseCaseException(AuthErrors.GoogleNotConfigured);

        var identity = await _validator.ValidateAsync(command.IdToken, cancellationToken);
        if (identity is null || !identity.EmailVerified) throw new UseCaseException(AuthErrors.GoogleIdentityRejected);

        var userId = await _accounts.FindIdByLoginAsync(ExternalLoginProviders.Google, identity.Subject, cancellationToken);
        if (userId is null)
        {
            userId = (await _accounts.FindByEmailAsync(identity.Email, cancellationToken))?.Id;
            if (userId is null)
            {
                var created = await _accounts.CreateExternalAsync(identity.Email, cancellationToken);
                if (!created.Succeeded) throw new UseCaseException(AuthErrors.GoogleAccountCreationFailed);
                userId = created.UserId;
            }
            else
            {
                if (!await LinkUnverifiedAccountAsync(userId.Value, cancellationToken))
                    throw new UseCaseException(AuthErrors.GoogleLinkFailed);
            }

            var linked = await _accounts.AddLoginAsync(userId.Value, ExternalLoginProviders.Google, identity.Subject, cancellationToken);
            if (!linked.Succeeded) throw new UseCaseException(AuthErrors.GoogleLinkFailed);
        }

        var tokens = await _tokens.IssueAsync(userId.Value, cancellationToken);
        return tokens ?? throw new UseCaseException(AuthErrors.Unauthenticated);
    }

    /// <summary>
    /// Pre-account-takeover defence: an unverified local account with this address may have been created by
    /// someone else. Google has proven ownership, so drop the unverified password and end every existing
    /// session before linking. False when a write fails, so the caller does not link to a half-cleaned account.
    /// </summary>
    private async Task<bool> LinkUnverifiedAccountAsync(Guid userId, CancellationToken cancellationToken)
    {
        var account = await _accounts.FindByIdAsync(userId, cancellationToken);
        if (account is not { EmailConfirmed: false }) return true;

        if (!(await _security.RemovePasswordAsync(userId, cancellationToken)).Succeeded) return false;
        if (!(await _security.MarkEmailConfirmedAsync(userId, cancellationToken)).Succeeded) return false;
        if (!(await _security.RotateSecurityStampAsync(userId, cancellationToken)).Succeeded) return false;

        await _refreshTokens.RevokeAllAsync(userId, "google-link", cancellationToken);
        return true;
    }
}
