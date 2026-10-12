using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.StudySessions.Queries.GetStudySessions;

public sealed class GetStudySessionsQueryHandler(IStudySessionRepository repository)
{
    public Task<IEnumerable<StudySession>> HandleAsync(GetStudySessionsQuery query, CancellationToken cancellationToken = default) =>
        repository.GetAllAsync(query.UserId, cancellationToken);
}
