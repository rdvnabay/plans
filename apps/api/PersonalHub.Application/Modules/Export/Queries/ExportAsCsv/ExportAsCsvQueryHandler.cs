using System.Text;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.Modules.Export;
using PersonalHub.Application.Modules.Export.Contracts;
using PersonalHub.Application.Modules.Export.Queries.GetExportData;

namespace PersonalHub.Application.Modules.Export.Queries.ExportAsCsv;

public sealed class ExportAsCsvQueryHandler(IStudySessionRepository sessionRepository)
{
    public async Task<string> HandleAsync(ExportAsCsvQuery query, CancellationToken cancellationToken = default)
    {
        var sessions = await sessionRepository.GetAllAsync(query.UserId, cancellationToken);
        var data = ExportSessionProjection.CreateSummary(sessions, query.ModuleKey);
        var csv = new StringBuilder();
        csv.AppendLine("Id,ModulKey,ModulAdi,KonuAdi,SureDakika,Dogru,Yanlis,Toplam,Net,Notlar,Tarih");

        foreach (var session in data.Sessions)
        {
            var values = new[]
            {
                session.Id,
                session.ModuleKey,
                session.ModuleName,
                session.SubjectName,
                session.DurationMinutes.ToString(System.Globalization.CultureInfo.InvariantCulture),
                session.CorrectCount?.ToString(System.Globalization.CultureInfo.InvariantCulture),
                session.IncorrectCount?.ToString(System.Globalization.CultureInfo.InvariantCulture),
                session.TotalCount?.ToString(System.Globalization.CultureInfo.InvariantCulture),
                session.NetScore?.ToString(System.Globalization.CultureInfo.InvariantCulture),
                session.Notes,
                session.CreatedAt
            };
            csv.AppendLine(string.Join(',', values.Select(EscapeCsvField)));
        }

        return csv.ToString();
    }

    private static string EscapeCsvField(string? value) =>
        $"\"{(value ?? string.Empty).Replace("\"", "\"\"").Replace("\r", " ").Replace("\n", " ")}\"";
}
