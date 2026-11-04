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
        if (command.UserId is not { } userId) throw new UseCaseException(AuthErrors.Unauthenticated);

        var account = await _accounts.FindByIdAsync(userId, cancellationToken);
        if (account is null) throw new UseCaseException(AuthErrors.Unauthenticated);
        if (account.EmailConfirmed) return;

        var code = command.Code?.Trim() ?? string.Empty;
        var check = await _codes.VerifyEmailConfirmationCodeAsync(userId, code, cancellationToken);
        if (check == CodeCheck.LockedOut) throw new UseCaseException(AuthErrors.LockedOut);
        if (check != CodeCheck.Valid) throw new UseCaseException(AuthErrors.InvalidCode);

        var confirmed = await _security.MarkEmailConfirmedAsync(userId, cancellationToken);
        if (!confirmed.Succeeded) throw new UseCaseException(AuthErrors.InvalidCode);

        await _security.ResetFailedAttemptsAsync(userId, cancellationToken);
    }
}
