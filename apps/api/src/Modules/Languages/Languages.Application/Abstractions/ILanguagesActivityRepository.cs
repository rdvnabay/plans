namespace PersonalHub.Modules.Languages.Application.Abstractions;

/// <summary>Languages' narrow port to legacy Activity persistence; implementations share the same unit of work.</summary>
public interface ILanguagesActivityRepository
{
    Task<IReadOnlyList<LanguagesSessionSummary>> GetSessionSummariesAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Guid AddSession(LanguagesActivitySession session);
}
