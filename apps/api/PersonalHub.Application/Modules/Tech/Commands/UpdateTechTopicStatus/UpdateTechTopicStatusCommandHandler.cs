using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopicStatus;

public sealed class UpdateTechTopicStatusCommandHandler(
    ITechRepository techRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(UpdateTechTopicStatusCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        if (!Enum.IsDefined(request.Status))
            throw new ArgumentOutOfRangeException(nameof(command), "Invalid topic status");

        if (!await techRepository.TopicExistsAsync(request.TopicId, cancellationToken))
            throw new KeyNotFoundException($"Topic not found: {request.TopicId}");

        var progress = await techRepository.GetTopicProgressAsync(userId, request.TopicId, cancellationToken);
        var now = timeProvider.GetUtcNow().UtcDateTime;
        if (progress is null)
        {
            progress = TechTopicProgress.Create(userId, request.TopicId, request.Status, now);
            techRepository.AddTopicProgress(progress);
        }
        else
        {
            progress.ChangeStatus(request.Status, now);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
