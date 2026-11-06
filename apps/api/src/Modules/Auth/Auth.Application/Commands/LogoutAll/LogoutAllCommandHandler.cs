using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;

namespace PersonalHub.Modules.Auth.Application.Commands.LogoutAll;

internal sealed class LogoutAllCommandHandler(
    IAccountStore accounts,
    IAccountSecurity security,
    IRefreshTokenStore refreshTokens) : ICommandHandler<LogoutAllCommand>
{
    public async Task HandleAsync(LogoutAllCommand command, CancellationToken cancellationToken = default)
    {
        if (await accounts.FindByIdAsync(command.UserId, cancellationToken) is null)
        {
            throw new UseCaseException(AuthErrors.Unauthenticated);
        }

        await refreshTokens.RevokeAllAsync(command.UserId, "logout-all", cancellationToken);

        var rotated = await security.RotateSecurityStampAsync(command.UserId, cancellationToken);
        if (!rotated.Succeeded)
        {
            throw new UseCaseException(AuthErrors.Unauthenticated);
        }
    }
}
