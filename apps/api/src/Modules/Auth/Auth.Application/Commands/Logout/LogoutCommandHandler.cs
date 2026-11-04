using PersonalHub.Modules.Auth.Application.Abstractions;

namespace PersonalHub.Modules.Auth.Application.Commands.Logout;

public sealed class LogoutCommandHandler
{
    private readonly IRefreshTokenStore _refreshTokens;

    internal LogoutCommandHandler(IRefreshTokenStore refreshTokens) => _refreshTokens = refreshTokens;

    public async Task HandleAsync(LogoutCommand command, CancellationToken cancellationToken = default) =>
        await _refreshTokens.RevokeAsync(command.RefreshToken, cancellationToken);
}
