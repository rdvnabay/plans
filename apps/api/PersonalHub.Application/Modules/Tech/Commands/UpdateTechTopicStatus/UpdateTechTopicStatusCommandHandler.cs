using PersonalHub.Application.Modules.Tech.Abstractions;

namespace PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopicStatus;

public sealed class UpdateTechTopicStatusCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(UpdateTechTopicStatusCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        await _techRepository.UpdateTopicStatusAsync(userId, request.TopicId, request.Status, cancellationToken);
    }
}
