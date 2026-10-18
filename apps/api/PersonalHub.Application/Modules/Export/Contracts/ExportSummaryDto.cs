namespace PersonalHub.Application.Modules.Export.Contracts;

public record ExportSummaryDto(int TotalSessions, int TotalMinutes, List<ExportSessionDto> Sessions);
