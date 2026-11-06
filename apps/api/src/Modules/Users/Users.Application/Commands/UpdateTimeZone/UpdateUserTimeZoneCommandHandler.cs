using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Abstractions;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Commands.UpdateTimeZone;

internal sealed class UpdateUserTimeZoneCommandHandler(
    IUserPreferencesRepository repository) : ICommandHandler<UpdateUserTimeZoneCommand, UserPreferencesResponse?>
{
    public async Task<UserPreferencesResponse?> HandleAsync(
        UpdateUserTimeZoneCommand command,
        CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(command.UserId, out var userId))
        {
            return null;
        }

        var updated = await repository.UpdateTimeZoneAsync(userId, command.TimeZoneId, cancellationToken);
        return updated ? new UserPreferencesResponse(command.TimeZoneId) : null;
    }
}
