using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;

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

    public async Task HandleAsync(ResendConfirmationCommand command, CancellationToken cancellationToken = default)
    {
        var account = await _accounts.FindByIdAsync(command.UserId, cancellationToken);
        if (account is null)
        {
            throw new UseCaseException(AuthErrors.Unauthenticated);
        }

        if (account.EmailConfirmed || account.Email is null)
        {
            return;
        }

        var code = await _codes.CreateEmailConfirmationCodeAsync(command.UserId, cancellationToken);
        if (code is not null)
        {
            await _emails.SendConfirmationAsync(account.Email, code, cancellationToken);
        }
    }
}
