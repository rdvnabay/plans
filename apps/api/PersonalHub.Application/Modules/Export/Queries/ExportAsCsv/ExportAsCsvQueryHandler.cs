using System.Text;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Export;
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
            var notes = session.Notes?.Replace(",", ";").Replace("\n", " ") ?? "";
            csv.AppendLine($"{session.Id},{session.ModuleKey},{session.ModuleName},{session.SubjectName}," +
                $"{session.DurationMinutes},{session.CorrectCount},{session.IncorrectCount}," +
                $"{session.TotalCount},{session.NetScore},{notes},{session.CreatedAt}");
        }

        return csv.ToString();
    }
}
