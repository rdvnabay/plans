namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>Reads the export projection without exposing internal domain entities.</summary>
public interface IStudySessionExportReader
{
    Task<IReadOnlyList<StudySessionRecord>> GetExportSessionsAsync(
        string userId,
        CancellationToken cancellationToken = default);
}
