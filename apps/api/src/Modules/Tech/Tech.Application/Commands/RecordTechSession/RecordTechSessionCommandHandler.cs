using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;

internal sealed class RecordTechSessionCommandHandler(
    ITechActivityRepository activityRepository,
    ITechUnitOfWork unitOfWork) : ICommandHandler<RecordTechSessionCommand, Guid>
{
    public async Task<Guid> HandleAsync(RecordTechSessionCommand command, CancellationToken cancellationToken = default)
    {
        var sessionId = activityRepository.AddSession(new TechActivitySession(
            command.UserId,
            command.TopicId.ToString(),
            command.TopicTitle,
            command.DurationMinutes,
            command.Notes));

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return sessionId;
    }
}
