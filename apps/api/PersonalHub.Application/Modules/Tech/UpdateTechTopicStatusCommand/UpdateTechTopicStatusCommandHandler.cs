using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Entities;
using PersonalHub.Application.Modules.Tech;

namespace PersonalHub.Application.Modules.Tech.UpdateTechTopicStatusCommand;

public sealed class UpdateTechTopicStatusCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(string userId, UpdateTopicStatusRequest request, CancellationToken cancellationToken = default)
    {
        await _techRepository.UpdateTopicStatusAsync(userId, request.TopicId, request.Status, cancellationToken);
    }
}
