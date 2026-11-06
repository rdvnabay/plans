using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.RefreshSession;

internal sealed class RefreshSessionCommandHandler(
    IRefreshTokenStore refreshTokens,
    IAuthTokens tokens) : ICommandHandler<RefreshSessionCommand, TokenResponse>
{
    public async Task<TokenResponse> HandleAsync(RefreshSessionCommand command, CancellationToken cancellationToken = default)
    {
        var rotation = await refreshTokens.RotateAsync(command.RefreshToken, cancellationToken);
        if (rotation.Status != RefreshRotationStatus.Rotated || rotation.Token is null)
            throw new UseCaseException(AuthErrors.SessionExpired);

        var access = await tokens.IssueAccessAsync(rotation.UserId, rotation.Token, cancellationToken);
        return access ?? throw new UseCaseException(AuthErrors.SessionExpired);
    }
}
