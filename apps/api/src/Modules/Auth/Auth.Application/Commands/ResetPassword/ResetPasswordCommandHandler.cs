using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.ResetPassword;

public sealed class ResetPasswordCommandHandler
{
    private readonly IAccountStore _accounts;
    private readonly IAccountSecurity _security;
    private readonly IAccountCodes _codes;
    private readonly IRefreshTokenStore _refreshTokens;
    private readonly IAuthTokens _tokens;

    internal ResetPasswordCommandHandler(
        IAccountStore accounts,
        IAccountSecurity security,
        IAccountCodes codes,
        IRefreshTokenStore refreshTokens,
        IAuthTokens tokens)
    {
        _accounts = accounts;
        _security = security;
        _codes = codes;
        _refreshTokens = refreshTokens;
        _tokens = tokens;
    }

    public async Task<TokenResponse> HandleAsync(ResetPasswordCommand command, CancellationToken cancellationToken = default)
    {
        var email = command.Email?.Trim();
        var code = command.Code?.Trim();
        if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(code) || string.IsNullOrEmpty(command.NewPassword))
            throw AuthFieldErrors.Single("code", "E-posta, kod ve yeni şifre gerekli.");

        var account = await _accounts.FindByEmailAsync(email, cancellationToken);
        if (account is null) throw new UseCaseException(AuthErrors.InvalidCode);

        var check = await _codes.VerifyPasswordResetCodeAsync(account.Id, code, cancellationToken);
        if (check == CodeCheck.LockedOut) throw new UseCaseException(AuthErrors.LockedOut);
        if (check != CodeCheck.Valid) throw new UseCaseException(AuthErrors.InvalidCode);

        // Rotates the security stamp, so this code and any other outstanding code stop working.
        var reset = await _security.ResetPasswordAsync(account.Id, code, command.NewPassword, cancellationToken);
        if (!reset.Succeeded) throw WriteFailure(reset);

        // The code arrived at this address, which proves ownership.
        if (!account.EmailConfirmed)
            await _security.MarkEmailConfirmedAsync(account.Id, cancellationToken);

        await _security.ResetFailedAttemptsAsync(account.Id, cancellationToken);
        await _refreshTokens.RevokeAllAsync(account.Id, "password-reset", cancellationToken);

        var tokens = await _tokens.IssueAsync(account.Id, cancellationToken);
        return tokens ?? throw new UseCaseException(AuthErrors.Unauthenticated);
    }

    /// <summary>Validation messages when the password is rejected; a vanished account is not a request error.</summary>
    private static Exception WriteFailure(AccountWriteResult result) =>
        result.Errors is { Count: > 0 } errors ? AuthFieldErrors.From(errors) : new UseCaseException(AuthErrors.InvalidCode);
}
