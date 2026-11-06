using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.StudySessions.Application.Contracts;

namespace PersonalHub.Modules.StudySessions.Application.Mapping;

internal static class StudySessionProjection
{
    public static StudySessionResponse ToDto(StudySession session) =>
        new(
            session.Id.Value,
            session.UserId,
            session.ModuleType,
            session.SubjectId,
            session.SubjectName,
            session.DurationMinutes,
            session.CorrectCount,
            session.IncorrectCount,
            session.EmptyCount,
            session.TotalCount,
            session.StartPage,
            session.EndPage,
            session.ReadingCycleNumber,
            session.Notes,
            session.SourceRecordId,
            session.PlanBlockId,
            session.CreatedAt,
            session.UpdatedAt);
}
