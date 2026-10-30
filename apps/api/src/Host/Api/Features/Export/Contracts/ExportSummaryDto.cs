namespace PersonalHub.Api.Features.Export.Contracts;

public record ExportSummaryDto(int TotalSessions, int TotalMinutes, List<ExportSessionDto> Sessions);
