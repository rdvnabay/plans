using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Auth.Application.Abstractions;

namespace PersonalHub.Modules.Auth.Application.Commands.Logout;

internal sealed class LogoutCommandHandler(IRefreshTokenStore refreshTokens) : ICommandHandler<LogoutCommand>
{
    public async Task HandleAsync(LogoutCommand command, CancellationToken cancellationToken = default) =>
        await refreshTokens.RevokeAsync(command.RefreshToken, cancellationToken);
}
