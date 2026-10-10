using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Interfaces;

public interface ISportService
{
    Task<SportsSummaryDto> GetSummaryAsync(string userId, CancellationToken cancellationToken = default);
    Task<SportSessionDto> RecordSessionAsync(string userId, CreateSportSessionRequest request, CancellationToken cancellationToken = default);
    Task DeleteSessionAsync(Guid sessionId, CancellationToken cancellationToken = default);
}
