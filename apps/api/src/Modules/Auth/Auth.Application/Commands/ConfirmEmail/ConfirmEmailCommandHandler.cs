using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.ConfirmEmail;

/// <summary>
/// Confirms the address with a short code. A wrong code counts as a failed access attempt, so the account
/// lockout caps guessing.
/// </summary>
internal sealed class ConfirmEmailCommandHandler(
    IAccountStore accounts,
    IAccountSecurity security,
    IAccountCodes codes) : ICommandHandler<ConfirmEmailCommand>
{
    public async Task HandleAsync(ConfirmEmailCommand command, CancellationToken cancellationToken = default)
    {
        var account = await accounts.FindByIdAsync(command.UserId, cancellationToken);
        if (account is null)
        {
            throw new UseCaseException(AuthErrors.Unauthenticated);
        }

        if (account.EmailConfirmed)
        {
            return;
        }

        var code = command.Code?.Trim() ?? string.Empty;
        var check = await codes.VerifyEmailConfirmationCodeAsync(command.UserId, code, cancellationToken);
        if (check == CodeCheck.LockedOut)
        {
            throw new UseCaseException(AuthErrors.LockedOut);
        }

        if (check != CodeCheck.Valid)
        {
            throw new UseCaseException(AuthErrors.InvalidCode);
        }

        var confirmed = await security.MarkEmailConfirmedAsync(command.UserId, cancellationToken);
        if (!confirmed.Succeeded)
        {
            throw new UseCaseException(AuthErrors.InvalidCode);
        }

        await security.ResetFailedAttemptsAsync(command.UserId, cancellationToken);
    }
}
