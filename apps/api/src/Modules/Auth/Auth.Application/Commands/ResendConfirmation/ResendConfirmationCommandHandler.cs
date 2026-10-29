using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.ResendConfirmation;

public sealed class ResendConfirmationCommandHandler
{
    private readonly IAccountStore _accounts;
    private readonly IAccountCodes _codes;
    private readonly IAccountEmails _emails;

    internal ResendConfirmationCommandHandler(IAccountStore accounts, IAccountCodes codes, IAccountEmails emails)
    {
        _accounts = accounts;
        _codes = codes;
        _emails = emails;
    }

    public async Task<AuthResult> HandleAsync(ResendConfirmationCommand command, CancellationToken cancellationToken = default)
    {
        if (command.UserId is not { } userId) return AuthResult.Fail(AuthFailure.Unauthenticated);

        var account = await _accounts.FindByIdAsync(userId, cancellationToken);
        if (account is null) return AuthResult.Fail(AuthFailure.Unauthenticated);
        if (account.EmailConfirmed || account.Email is null) return AuthResult.Ok();

        var code = await _codes.CreateEmailConfirmationCodeAsync(userId, cancellationToken);
        if (code is not null) await _emails.SendConfirmationAsync(account.Email, code, cancellationToken);
        return AuthResult.Ok();
    }
}
