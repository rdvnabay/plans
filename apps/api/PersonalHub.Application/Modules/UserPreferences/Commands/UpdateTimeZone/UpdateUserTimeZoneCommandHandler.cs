using PersonalHub.Application.Modules.UserPreferences.Abstractions;
using PersonalHub.Application.Modules.UserPreferences.Contracts;

namespace PersonalHub.Application.Modules.UserPreferences.Commands.UpdateTimeZone;

public sealed class UpdateUserTimeZoneCommandHandler(IUserPreferencesRepository repository)
{
    public async Task<UserPreferencesResponse?> HandleAsync(UpdateUserTimeZoneCommand command, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(command.UserId, out var userId)) return null;
        var updated = await repository.UpdateTimeZoneAsync(userId, command.Request.TimeZoneId, cancellationToken);
        return updated ? new UserPreferencesResponse(command.Request.TimeZoneId) : null;
    }
}
