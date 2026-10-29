using PersonalHub.Application.Modules.Export.Contracts;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Application.Modules.Export.Mapping;

internal static class ExportSessionProjection
{
    private static readonly IReadOnlyDictionary<ModuleType, (string Key, string Name)> ModuleMetadata =
        SessionModules.All.ToDictionary(module => module.Type, module => (module.Key, module.Name));

    public static IReadOnlyCollection<string> ExamTopicIds(IEnumerable<StudySession> sessions) =>
        sessions
            .Where(session => session.ModuleType == ModuleType.Exam)
            .Select(session => session.SubjectId)
            .ToHashSet(StringComparer.Ordinal);

    public static ExportSummaryDto CreateSummary(
        IEnumerable<StudySession> source,
        IReadOnlyDictionary<string, string> examTypes,
        IExamStudyInsightsApi examStudyInsightsApi,
        string? moduleKey)
    {
        var sessions = source
            .Where(session => string.IsNullOrWhiteSpace(moduleKey) ||
                ModuleMetadata.TryGetValue(session.ModuleType, out var metadata) && metadata.Key == moduleKey)
            .OrderByDescending(session => session.CreatedAt)
            .Select(session =>
            {
                var metadata = ModuleMetadata.TryGetValue(session.ModuleType, out var found)
                    ? found
                    : ("unknown", "Bilinmiyor");
                examTypes.TryGetValue(session.SubjectId, out var examTypeKey);
                var net = examStudyInsightsApi.CalculateSessionNet(session.ModuleType == ModuleType.Exam, session.CorrectCount, session.IncorrectCount, examTypeKey);

                return new ExportSessionDto(
                    session.Id.ToString(),
                    metadata.Item1,
                    metadata.Item2,
                    session.SubjectName,
                    session.DurationMinutes,
                    session.CorrectCount,
                    session.IncorrectCount,
                    session.TotalCount,
                    net,
                    session.Notes,
                    session.CreatedAt.ToString("O"));
            })
            .ToList();

        return new ExportSummaryDto(sessions.Count, sessions.Sum(session => session.DurationMinutes), sessions);
    }
}
