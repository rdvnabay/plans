using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;

/// <summary>Çalışma oturumunu ve varsa çalışma notunu tek kayıtta yazar.</summary>
internal sealed class RecordIslamSessionCommandHandler(
    IIslamRepository islamRepository,
    IIslamActivityRepository activityRepository,
    IIslamUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<RecordIslamSessionCommand, Guid>
{
    public async Task<Guid> HandleAsync(
        RecordIslamSessionCommand command,
        CancellationToken cancellationToken = default)
    {
        var session = new IslamActivitySession(
            Guid.NewGuid(),
            command.UserId,
            command.TopicId.ToString(),
            command.TopicTitle,
            command.DurationMinutes,
            command.Notes,
            timeProvider.GetUtcNow().UtcDateTime);
        activityRepository.AddSession(session);

        if (!string.IsNullOrWhiteSpace(command.Notes))
        {
            islamRepository.AddNote(IslamStudyNote.Create(
                IslamStudyNoteId.New(),
                command.UserId,
                new IslamTopicId(command.TopicId),
                $"{command.TopicTitle} - Çalışma Notu",
                command.Notes,
                command.ReferenceSource,
                timeProvider.GetUtcNow().UtcDateTime));
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return session.Id;
    }
}
