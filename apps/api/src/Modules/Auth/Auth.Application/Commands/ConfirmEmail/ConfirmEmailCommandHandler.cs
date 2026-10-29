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

    public async Task<AuthResult> HandleAsync(ConfirmEmailCommand command, CancellationToken cancellationToken = default)
    {
        if (command.UserId is not { } userId) return AuthResult.Fail(AuthFailure.Unauthenticated);

        var account = await _accounts.FindByIdAsync(userId, cancellationToken);
        if (account is null) return AuthResult.Fail(AuthFailure.Unauthenticated);
        if (account.EmailConfirmed) return AuthResult.Ok();

        var code = command.Code?.Trim() ?? string.Empty;
        var check = await _codes.VerifyEmailConfirmationCodeAsync(userId, code, cancellationToken);
        if (check == CodeCheck.LockedOut) return AuthResult.Fail(AuthFailure.LockedOut);
        if (check != CodeCheck.Valid) return AuthResult.Fail(AuthFailure.InvalidCode);

        var confirmed = await _security.MarkEmailConfirmedAsync(userId, cancellationToken);
        if (!confirmed.Succeeded) return AuthResult.Fail(AuthFailure.InvalidCode);

        await _security.ResetFailedAttemptsAsync(userId, cancellationToken);
        return AuthResult.Ok();
    }
}
