using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.ConfirmEmail;

/// <summary>
/// Confirms the address with a short code. A wrong code counts as a failed access attempt, so the account
/// lockout caps guessing.
/// </summary>
public sealed class ConfirmEmailCommandHandler
{
    private readonly IAccountStore _accounts;
    private readonly IAccountSecurity _security;
    private readonly IAccountCodes _codes;

    internal ConfirmEmailCommandHandler(IAccountStore accounts, IAccountSecurity security, IAccountCodes codes)
    {
        _accounts = accounts;
        _security = security;
        _codes = codes;
    }

    public async Task HandleAsync(ConfirmEmailCommand command, CancellationToken cancellationToken = default)
    {
        var account = await _accounts.FindByIdAsync(command.UserId, cancellationToken);
        if (account is null)
        {
            throw new UseCaseException(AuthErrors.Unauthenticated);
        }

        if (account.EmailConfirmed)
        {
            return;
        }

        var code = command.Code?.Trim() ?? string.Empty;
        var check = await _codes.VerifyEmailConfirmationCodeAsync(command.UserId, code, cancellationToken);
        if (check == CodeCheck.LockedOut)
        {
            throw new UseCaseException(AuthErrors.LockedOut);
        }

        if (check != CodeCheck.Valid)
        {
            throw new UseCaseException(AuthErrors.InvalidCode);
        }

        var confirmed = await _security.MarkEmailConfirmedAsync(command.UserId, cancellationToken);
        if (!confirmed.Succeeded)
        {
            throw new UseCaseException(AuthErrors.InvalidCode);
        }

        await _security.ResetFailedAttemptsAsync(command.UserId, cancellationToken);
    }
}
