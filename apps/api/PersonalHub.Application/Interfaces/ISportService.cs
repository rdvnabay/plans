using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Interfaces;

public interface ISportService
{
    Task<SportsSummaryDto> GetSummaryAsync(string userId, CancellationToken cancellationToken = default);
    Task<SportsAnalyticsResponse> GetAnalyticsAsync(string userId, string timeframe, CancellationToken cancellationToken = default);
    Task<SportsCalendarResponse> GetCalendarAsync(string userId, int year, int month, CancellationToken cancellationToken = default);
    Task<SportsComparisonResponse> ComparePeriodsAsync(string userId, DateTime startA, DateTime endA, DateTime startB, DateTime endB, string labelA, string labelB, CancellationToken cancellationToken = default);
    Task<SportSessionDto> RecordSessionAsync(string userId, CreateSportSessionRequest request, CancellationToken cancellationToken = default);
    Task<List<SportSessionDto>> ImportHuaweiActivitiesAsync(string userId, HuaweiSportImportRequest request, CancellationToken cancellationToken = default);
    Task DeleteSessionAsync(Guid sessionId, CancellationToken cancellationToken = default);
}
