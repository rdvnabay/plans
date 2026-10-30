namespace PersonalHub.Api.Features.Dashboard.Contracts;

public record RecentActivityItemDto(
    Guid Id,
    string ModuleKey,
    string ModuleName,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? TotalCount,
    double? NetScore,
    string? Notes,
    DateTime CreatedAt
);
