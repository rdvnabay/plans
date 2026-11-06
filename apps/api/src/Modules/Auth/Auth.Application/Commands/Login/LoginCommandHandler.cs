using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.Login;

internal sealed class LoginCommandHandler(
    IAccountStore accounts,
    IAccountSignIn signIn,
    IAuthTokens tokens) : ICommandHandler<LoginCommand, TokenResponse>
{
    public async Task<TokenResponse> HandleAsync(LoginCommand command, CancellationToken cancellationToken = default)
    {
        var email = command.Email?.Trim();
        var password = command.Password ?? string.Empty;
        var account = string.IsNullOrEmpty(email) ? null : await accounts.FindByEmailAsync(email, cancellationToken);

        // A missing account still runs the password check so it spends the same time as a wrong password.
        var check = await signIn.CheckPasswordAsync(account?.Id, password, cancellationToken);
        if (account is null) throw new UseCaseException(AuthErrors.InvalidCredentials);

        return check switch
        {
            PasswordCheck.LockedOut => throw new UseCaseException(AuthErrors.LockedOut),
            PasswordCheck.Invalid => throw new UseCaseException(AuthErrors.InvalidCredentials),
            _ => await IssueAsync(account.Id, cancellationToken),
        };
    }

    private async Task<TokenResponse> IssueAsync(Guid userId, CancellationToken cancellationToken)
    {
        var issuedTokens = await tokens.IssueAsync(userId, cancellationToken);
        return issuedTokens ?? throw new UseCaseException(AuthErrors.Unauthenticated);
    }
}
