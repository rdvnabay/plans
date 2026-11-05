namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Supplies the activity list required by host export use cases.
/// </summary>
public interface IStudySessionExportReader
{
    Task<IReadOnlyList<StudySessionActivity>> GetAllAsync(
        string userId,
        CancellationToken cancellationToken = default);
}
