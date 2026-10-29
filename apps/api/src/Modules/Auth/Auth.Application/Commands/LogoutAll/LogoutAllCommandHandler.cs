using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.LogoutAll;

public sealed class LogoutAllCommandHandler
{
    private readonly IAccountStore _accounts;
    private readonly IAccountSecurity _security;
    private readonly IRefreshTokenStore _refreshTokens;

    internal LogoutAllCommandHandler(IAccountStore accounts, IAccountSecurity security, IRefreshTokenStore refreshTokens)
    {
        _accounts = accounts;
        _security = security;
        _refreshTokens = refreshTokens;
    }

    public async Task<AuthResult> HandleAsync(LogoutAllCommand command, CancellationToken cancellationToken = default)
    {
        if (command.UserId is not { } userId) return AuthResult.Fail(AuthFailure.Unauthenticated);
        if (await _accounts.FindByIdAsync(userId, cancellationToken) is null) return AuthResult.Fail(AuthFailure.Unauthenticated);

        await _refreshTokens.RevokeAllAsync(userId, "logout-all", cancellationToken);
        var rotated = await _security.RotateSecurityStampAsync(userId, cancellationToken);
        return rotated.Succeeded ? AuthResult.Ok() : AuthResult.Fail(AuthFailure.Unauthenticated);
    }
}
