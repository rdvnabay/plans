using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Modules.Goals.Application.Abstractions;

public interface IGoalStudySessionProvider
{
    Task<IReadOnlyCollection<StudySession>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
}
