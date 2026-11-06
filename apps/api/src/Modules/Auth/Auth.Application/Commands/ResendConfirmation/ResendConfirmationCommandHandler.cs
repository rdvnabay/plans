using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;

namespace PersonalHub.Modules.Auth.Application.Commands.ResendConfirmation;

internal sealed class ResendConfirmationCommandHandler(
    IAccountStore accounts,
    IAccountCodes codes,
    IAccountEmails emails) : ICommandHandler<ResendConfirmationCommand>
{
    public async Task HandleAsync(ResendConfirmationCommand command, CancellationToken cancellationToken = default)
    {
        var account = await accounts.FindByIdAsync(command.UserId, cancellationToken);
        if (account is null)
        {
            throw new UseCaseException(AuthErrors.Unauthenticated);
        }

        if (account.EmailConfirmed || account.Email is null)
        {
            return;
        }

        var code = await codes.CreateEmailConfirmationCodeAsync(command.UserId, cancellationToken);
        if (code is not null)
        {
            await emails.SendConfirmationAsync(account.Email, code, cancellationToken);
        }
    }
}
