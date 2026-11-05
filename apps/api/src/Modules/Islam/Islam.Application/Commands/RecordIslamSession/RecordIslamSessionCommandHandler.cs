using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;

/// <summary>Çalışma oturumunu ve varsa çalışma notunu tek kayıtta yazar.</summary>
public sealed class RecordIslamSessionCommandHandler(
    IIslamRepository islamRepository,
    IIslamActivityRepository activityRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider,
    IValidator<RecordIslamSessionCommand> validator)
{
    public async Task<Guid> HandleAsync(
        RecordIslamSessionCommand command,
        CancellationToken cancellationToken = default)
    {
        await validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var request = command.Request;
        var session = new IslamActivitySession(
            Guid.NewGuid(),
            command.UserId,
            request.TopicId,
            request.TopicTitle,
            request.DurationMinutes,
            request.Notes,
            timeProvider.GetUtcNow().UtcDateTime);
        activityRepository.AddSession(session);

        if (!string.IsNullOrWhiteSpace(request.Notes))
        {
            islamRepository.AddNote(IslamStudyNote.Create(
                Guid.CreateVersion7(),
                command.UserId,
                request.TopicId,
                $"{request.TopicTitle} - Çalışma Notu",
                request.Notes,
                request.ReferenceSource,
                timeProvider.GetUtcNow().UtcDateTime));
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return session.Id;
    }
}
