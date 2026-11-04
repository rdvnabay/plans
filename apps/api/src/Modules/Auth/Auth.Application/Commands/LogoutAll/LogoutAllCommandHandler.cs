using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;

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

    public async Task HandleAsync(LogoutAllCommand command, CancellationToken cancellationToken = default)
    {
        if (command.UserId is not { } userId) throw new UseCaseException(AuthErrors.Unauthenticated);
        if (await _accounts.FindByIdAsync(userId, cancellationToken) is null) throw new UseCaseException(AuthErrors.Unauthenticated);

        await _refreshTokens.RevokeAllAsync(userId, "logout-all", cancellationToken);
        var rotated = await _security.RotateSecurityStampAsync(userId, cancellationToken);
        if (!rotated.Succeeded) throw new UseCaseException(AuthErrors.Unauthenticated);
    }
}
