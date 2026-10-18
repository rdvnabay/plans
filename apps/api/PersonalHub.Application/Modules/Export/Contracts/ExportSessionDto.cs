namespace PersonalHub.Application.Modules.Export.Contracts;

public record ExportSessionDto(
    string Id,
    string ModuleKey,
    string ModuleName,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? TotalCount,
    double? NetScore,
    string? Notes,
    string CreatedAt);
