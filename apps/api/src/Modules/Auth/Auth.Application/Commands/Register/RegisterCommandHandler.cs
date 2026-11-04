using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.Register;

public sealed class RegisterCommandHandler
{
    private readonly IAccountStore _accounts;
    private readonly IAccountCodes _codes;
    private readonly IAccountEmails _emails;
    private readonly IAuthTokens _tokens;

    internal RegisterCommandHandler(IAccountStore accounts, IAccountCodes codes, IAccountEmails emails, IAuthTokens tokens)
    {
        _accounts = accounts;
        _codes = codes;
        _emails = emails;
        _tokens = tokens;
    }

    public async Task<TokenResponse> HandleAsync(RegisterCommand command, CancellationToken cancellationToken = default)
    {
        var email = command.Email?.Trim();
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrEmpty(command.Password))
            throw AuthFieldErrors.Single("email", "E-posta ve şifre gerekli.");

        var created = await _accounts.CreateWithPasswordAsync(email, command.Password, cancellationToken);
        if (!created.Succeeded) throw AuthFieldErrors.From(created.Errors);

        var code = await _codes.CreateEmailConfirmationCodeAsync(created.UserId, cancellationToken);
        if (code is not null) await _emails.SendConfirmationAsync(email, code, cancellationToken);

        var tokens = await _tokens.IssueAsync(created.UserId, cancellationToken);
        return tokens ?? throw new UseCaseException(AuthErrors.Unauthenticated);
    }
}
