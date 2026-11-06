using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;

public sealed class RecordTechSessionCommandHandler : ICommandHandler<RecordTechSessionCommand, Guid>(
    ITechActivityRepository activityRepository,
    IUnitOfWork unitOfWork)
{
    public async Task<Guid> HandleAsync(RecordTechSessionCommand command, CancellationToken cancellationToken = default)
    {
        var sessionId = activityRepository.AddSession(new TechActivitySession(
            command.UserId,
            command.TopicId,
            command.TopicTitle,
            command.DurationMinutes,
            command.Notes));

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return sessionId;
    }
}
