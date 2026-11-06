using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Auth.Application.Abstractions;

namespace PersonalHub.Modules.Auth.Application.Commands.ForgotPassword;

internal sealed class ForgotPasswordCommandHandler(
    IAccountStore accounts,
    IAccountSignIn signIn,
    IAccountCodes codes,
    IAccountEmails emails) : ICommandHandler<ForgotPasswordCommand>
{
    public async Task HandleAsync(ForgotPasswordCommand command, CancellationToken cancellationToken = default)
    {
        var email = command.Email?.Trim();
        if (string.IsNullOrEmpty(email)) return;

        var account = await accounts.FindByEmailAsync(email, cancellationToken);
        if (account?.Email is null) return;
        if (await signIn.IsLockedOutAsync(account.Id, cancellationToken)) return;

        var code = await codes.CreatePasswordResetCodeAsync(account.Id, cancellationToken);
        if (code is not null) await emails.SendPasswordResetAsync(account.Email, code, cancellationToken);
    }
}
