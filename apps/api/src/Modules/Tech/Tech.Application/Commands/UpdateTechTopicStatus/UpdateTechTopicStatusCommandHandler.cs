using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopicStatus;

internal sealed class UpdateTechTopicStatusCommandHandler(
    ITechRepository techRepository,
    ITechUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<UpdateTechTopicStatusCommand>
{
    public async Task HandleAsync(UpdateTechTopicStatusCommand command, CancellationToken cancellationToken = default)
    {
        if (!Enum.IsDefined(command.Status))
            throw new ArgumentOutOfRangeException(nameof(command), "Invalid topic status");

        if (!await techRepository.TopicExistsAsync(command.TopicId, cancellationToken))
            throw new UseCaseException(TechErrors.TopicNotFound);

        var progress = await techRepository.GetTopicProgressAsync(command.UserId, command.TopicId, cancellationToken);
        var now = timeProvider.GetUtcNow().UtcDateTime;

        if (progress is null)
        {
            progress = TechTopicProgress.Create(
                TechTopicProgressId.New(),
                command.UserId,
                command.TopicId,
                command.Status,
                now);

            techRepository.AddTopicProgress(progress);
        }
        else
        {
            progress.ChangeStatus(command.Status, now);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
