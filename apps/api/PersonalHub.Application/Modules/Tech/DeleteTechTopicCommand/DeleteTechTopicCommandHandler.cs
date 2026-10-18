using PersonalHub.Application.Modules.Tech;
using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Tech.DeleteTechTopicCommand;

public sealed class DeleteTechTopicCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(string userId, string phaseId, string topicId, CancellationToken cancellationToken = default)
    {
        await _techRepository.DeleteTopicAsync(userId, phaseId, topicId, cancellationToken);
    }
}
