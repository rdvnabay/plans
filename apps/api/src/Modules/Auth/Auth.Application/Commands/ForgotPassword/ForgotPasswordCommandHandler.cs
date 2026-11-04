using PersonalHub.Modules.Auth.Application.Abstractions;

namespace PersonalHub.Modules.Auth.Application.Commands.ForgotPassword;

public sealed class ForgotPasswordCommandHandler
{
    private readonly IAccountStore _accounts;
    private readonly IAccountSignIn _signIn;
    private readonly IAccountCodes _codes;
    private readonly IAccountEmails _emails;

    internal ForgotPasswordCommandHandler(IAccountStore accounts, IAccountSignIn signIn, IAccountCodes codes, IAccountEmails emails)
    {
        _accounts = accounts;
        _signIn = signIn;
        _codes = codes;
        _emails = emails;
    }

    public async Task HandleAsync(ForgotPasswordCommand command, CancellationToken cancellationToken = default)
    {
        var email = command.Email?.Trim();
        if (string.IsNullOrEmpty(email)) return;

        var account = await _accounts.FindByEmailAsync(email, cancellationToken);
        if (account?.Email is null) return;
        if (await _signIn.IsLockedOutAsync(account.Id, cancellationToken)) return;

        var code = await _codes.CreatePasswordResetCodeAsync(account.Id, cancellationToken);
        if (code is not null) await _emails.SendPasswordResetAsync(account.Email, code, cancellationToken);
    }
}
