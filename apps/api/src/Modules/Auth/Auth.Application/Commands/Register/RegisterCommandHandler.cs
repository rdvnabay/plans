using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.Register;

internal sealed class RegisterCommandHandler(
    IAccountStore accounts,
    IAccountCodes codes,
    IAccountEmails emails,
    IAuthTokens tokens) : ICommandHandler<RegisterCommand, TokenResponse>
{
    public async Task<TokenResponse> HandleAsync(RegisterCommand command, CancellationToken cancellationToken = default)
    {
        var email = command.Email?.Trim();
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrEmpty(command.Password))
            throw AuthFieldErrors.Single("email", "E-posta ve şifre gerekli.");

        var created = await accounts.CreateWithPasswordAsync(email, command.Password, cancellationToken);
        if (!created.Succeeded) throw AuthFieldErrors.From(created.Errors);

        var code = await codes.CreateEmailConfirmationCodeAsync(created.UserId, cancellationToken);
        if (code is not null) await emails.SendConfirmationAsync(email, code, cancellationToken);

        var issuedTokens = await tokens.IssueAsync(created.UserId, cancellationToken);
        return issuedTokens ?? throw new UseCaseException(AuthErrors.Unauthenticated);
    }
}
