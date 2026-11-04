using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.RefreshSession;

public sealed class RefreshSessionCommandHandler
{
    private readonly IRefreshTokenStore _refreshTokens;
    private readonly IAuthTokens _tokens;

    internal RefreshSessionCommandHandler(IRefreshTokenStore refreshTokens, IAuthTokens tokens)
    {
        _refreshTokens = refreshTokens;
        _tokens = tokens;
    }

    public async Task<TokenResponse> HandleAsync(RefreshSessionCommand command, CancellationToken cancellationToken = default)
    {
        var rotation = await _refreshTokens.RotateAsync(command.RefreshToken, cancellationToken);
        if (rotation.Status != RefreshRotationStatus.Rotated || rotation.Token is null)
            throw new UseCaseException(AuthErrors.SessionExpired);

        var access = await _tokens.IssueAccessAsync(rotation.UserId, rotation.Token, cancellationToken);
        return access ?? throw new UseCaseException(AuthErrors.SessionExpired);
    }
}
