using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.ResetPassword;

internal sealed class ResetPasswordCommandHandler(
    IAccountStore accounts,
    IAccountSecurity security,
    IAccountCodes codes,
    IRefreshTokenStore refreshTokens,
    IAuthTokens tokens) : ICommandHandler<ResetPasswordCommand, TokenResponse>
{
    public async Task<TokenResponse> HandleAsync(ResetPasswordCommand command, CancellationToken cancellationToken = default)
    {
        var email = command.Email?.Trim();
        var code = command.Code?.Trim();
        if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(code) || string.IsNullOrEmpty(command.NewPassword))
            throw AuthFieldErrors.Single("code", "E-posta, kod ve yeni şifre gerekli.");

        var account = await accounts.FindByEmailAsync(email, cancellationToken);
        if (account is null) throw new UseCaseException(AuthErrors.InvalidCode);

        var check = await codes.VerifyPasswordResetCodeAsync(account.Id, code, cancellationToken);
        if (check == CodeCheck.LockedOut) throw new UseCaseException(AuthErrors.LockedOut);
        if (check != CodeCheck.Valid) throw new UseCaseException(AuthErrors.InvalidCode);

        // Rotates the security stamp, so this code and any other outstanding code stop working.
        var reset = await security.ResetPasswordAsync(account.Id, code, command.NewPassword, cancellationToken);
        if (!reset.Succeeded) throw WriteFailure(reset);

        // The code arrived at this address, which proves ownership.
        if (!account.EmailConfirmed)
            await security.MarkEmailConfirmedAsync(account.Id, cancellationToken);

        await security.ResetFailedAttemptsAsync(account.Id, cancellationToken);
        await refreshTokens.RevokeAllAsync(account.Id, "password-reset", cancellationToken);

        var issuedTokens = await tokens.IssueAsync(account.Id, cancellationToken);
        return issuedTokens ?? throw new UseCaseException(AuthErrors.Unauthenticated);
    }

    /// <summary>Validation messages when the password is rejected; a vanished account is not a request error.</summary>
    private static Exception WriteFailure(AccountWriteResult result) =>
        result.Errors is { Count: > 0 } errors ? AuthFieldErrors.From(errors) : new UseCaseException(AuthErrors.InvalidCode);
}
