using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Islam.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Islam.Commands.RecordIslamSession;

/// <summary>Çalışma oturumunu ve varsa çalışma notunu tek kayıtta yazar.</summary>
public sealed class RecordIslamSessionCommandHandler(
    IIslamRepository islamRepository,
    IStudySessionRepository sessionRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task<Guid> HandleAsync(
        RecordIslamSessionCommand command,
        CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var session = new StudySession
        {
            UserId = command.UserId,
            ModuleType = ModuleType.Islam,
            SubjectId = request.TopicId,
            SubjectName = request.TopicTitle,
            DurationMinutes = request.DurationMinutes,
            Notes = request.Notes,
            CreatedAt = timeProvider.GetUtcNow().UtcDateTime
        };
        sessionRepository.Add(session);

        if (!string.IsNullOrWhiteSpace(request.Notes))
        {
            islamRepository.AddNote(IslamStudyNote.Create(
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
