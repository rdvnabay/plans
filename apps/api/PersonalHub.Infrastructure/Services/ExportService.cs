using System.Text;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Infrastructure.Services;

public class ExportService : IExportService
{
    private readonly IStudySessionRepository _sessionRepo;

    private static readonly Dictionary<ModuleType, (string Key, string Name)> ModuleMeta = new()
    {
        [ModuleType.Exam]    = ("exam",     "Sınav Hazırlık"),
        [ModuleType.Library] = ("library",  "Kitap Rafı"),
        [ModuleType.Sports]  = ("sports",   "Spor Takibi"),
        [ModuleType.Islam]   = ("islam",    "İslami Gelişim"),
        [ModuleType.Language]= ("language", "Dil Öğrenme"),
        [ModuleType.Tech]    = ("tech",     "Yazılım & YZ"),
    };

    public ExportService(IStudySessionRepository sessionRepo)
    {
        _sessionRepo = sessionRepo;
    }

    public async Task<ExportSummaryDto> GetExportDataAsync(string userId, string? moduleKey = null)
    {
        var sessionEnum = await _sessionRepo.GetAllAsync(userId);
        var sessions = sessionEnum.ToList();

        if (!string.IsNullOrWhiteSpace(moduleKey))
        {
            sessions = sessions.Where(s =>
                ModuleMeta.TryGetValue(s.ModuleType, out var m) && m.Key == moduleKey
            ).ToList();
        }

        var dtos = sessions
            .OrderByDescending(s => s.CreatedAt)
            .Select(s =>
            {
                var meta = ModuleMeta.TryGetValue(s.ModuleType, out var t) ? t : ("unknown", "Bilinmiyor");
                var key = meta.Item1;
                var name = meta.Item2;
                double? net = null;
                if (s.CorrectCount.HasValue && s.IncorrectCount.HasValue)
                    net = s.CorrectCount.Value - s.IncorrectCount.Value / 4.0;

                return new ExportSessionDto(
                    s.Id.ToString(),
                    key,
                    name,
                    s.SubjectName,
                    s.DurationMinutes,
                    s.CorrectCount,
                    s.IncorrectCount,
                    s.TotalCount,
                    net.HasValue ? Math.Round(net.Value, 2) : null,
                    s.Notes,
                    s.CreatedAt.ToString("O")
                );
            })
            .ToList();

        return new ExportSummaryDto(dtos.Count, dtos.Sum(d => d.DurationMinutes), dtos);
    }

    public async Task<string> ExportAsCsvAsync(string userId, string? moduleKey = null)
    {
        var data = await GetExportDataAsync(userId, moduleKey);

        var sb = new StringBuilder();
        sb.AppendLine("Id,ModulKey,ModulAdi,KonuAdi,SureDakika,Dogru,Yanlis,Toplam,Net,Notlar,Tarih");

        foreach (var s in data.Sessions)
        {
            var notes = s.Notes?.Replace(",", ";").Replace("\n", " ") ?? "";
            sb.AppendLine($"{s.Id},{s.ModuleKey},{s.ModuleName},{s.SubjectName}," +
                          $"{s.DurationMinutes},{s.CorrectCount},{s.IncorrectCount}," +
                          $"{s.TotalCount},{s.NetScore},{notes},{s.CreatedAt}");
        }

        return sb.ToString();
    }
}
