using PersonalHub.Application.Modules.Tech.Abstractions;

namespace PersonalHub.Application.Modules.Tech.Commands.DeleteTechTopic;

public sealed class DeleteTechTopicCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(DeleteTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, phaseId, topicId) = (command.UserId, command.PhaseId, command.TopicId);
        await _techRepository.DeleteTopicAsync(userId, phaseId, topicId, cancellationToken);
    }
}
