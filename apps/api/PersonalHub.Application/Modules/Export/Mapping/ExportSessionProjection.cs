using PersonalHub.Application.Modules.Export.Contracts;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Export.Mapping;

internal static class ExportSessionProjection
{
    private static readonly IReadOnlyDictionary<ModuleType, (string Key, string Name)> ModuleMetadata =
        new Dictionary<ModuleType, (string Key, string Name)>
        {
            [ModuleType.Exam] = ("exam", "Sınav Hazırlık"),
            [ModuleType.Library] = ("library", "Kitap Rafı"),
            [ModuleType.Sports] = ("sports", "Spor Takibi"),
            [ModuleType.Islam] = ("islam", "İslami Gelişim"),
            [ModuleType.Language] = ("language", "Dil Öğrenme"),
            [ModuleType.Tech] = ("tech", "Yazılım & YZ")
        };

    public static ExportSummaryDto CreateSummary(IEnumerable<StudySession> source, string? moduleKey)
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
                double? net = session.CorrectCount.HasValue && session.IncorrectCount.HasValue
                    ? Math.Round(session.CorrectCount.Value - session.IncorrectCount.Value / 4.0, 2)
                    : null;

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
