using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Islam.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Islam.Commands.RecordIslamSession;

public sealed class RecordIslamSessionCommandHandler(
    IIslamRepository islamRepository,
    IStudySessionRepository sessionRepository,
    ITransactionRunner transactionRunner,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(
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

        await transactionRunner.ExecuteAsync(async token =>
        {
            await sessionRepository.AddAsync(session, token);
            if (!string.IsNullOrWhiteSpace(request.Notes))
            {
                var note = IslamStudyNote.Create(
                    command.UserId,
                    request.TopicId,
                    $"{request.TopicTitle} - Çalışma Notu",
                    request.Notes,
                    request.ReferenceSource,
                    timeProvider.GetUtcNow().UtcDateTime);
                await islamRepository.AddNoteAsync(note, token);
            }
        }, cancellationToken);
    }
}
