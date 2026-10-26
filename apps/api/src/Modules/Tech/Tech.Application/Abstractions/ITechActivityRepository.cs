namespace PersonalHub.Modules.Tech.Application.Abstractions;

/// <summary>Tech's narrow port to legacy Activity persistence; implementations share the same unit of work.</summary>
public interface ITechActivityRepository
{
    Task<IReadOnlyList<TechSessionSummary>> GetSessionSummariesAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Guid AddSession(TechActivitySession session);
}
