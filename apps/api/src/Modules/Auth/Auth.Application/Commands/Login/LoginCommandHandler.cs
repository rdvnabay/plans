using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.Login;

public sealed class LoginCommandHandler
{
    private readonly IAccountStore _accounts;
    private readonly IAccountSignIn _signIn;
    private readonly IAuthTokens _tokens;

    internal LoginCommandHandler(IAccountStore accounts, IAccountSignIn signIn, IAuthTokens tokens)
    {
        _accounts = accounts;
        _signIn = signIn;
        _tokens = tokens;
    }

    public async Task<TokenResponse> HandleAsync(LoginCommand command, CancellationToken cancellationToken = default)
    {
        var email = command.Email?.Trim();
        var password = command.Password ?? string.Empty;
        var account = string.IsNullOrEmpty(email) ? null : await _accounts.FindByEmailAsync(email, cancellationToken);

        // A missing account still runs the password check so it spends the same time as a wrong password.
        var check = await _signIn.CheckPasswordAsync(account?.Id, password, cancellationToken);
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
        var tokens = await _tokens.IssueAsync(userId, cancellationToken);
        return tokens ?? throw new UseCaseException(AuthErrors.Unauthenticated);
    }
}
