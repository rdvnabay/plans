using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Time;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.StudySessions.Queries.GetStudySessions;

public sealed class GetStudySessionsQueryHandler(IStudySessionRepository repository, IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<IEnumerable<StudySession>> HandleAsync(GetStudySessionsQuery query, CancellationToken cancellationToken = default)
    {
        if (query.Date is not { } date) return await repository.GetAllAsync(query.UserId, cancellationToken);

        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var localStart = date.ToDateTime(TimeOnly.MinValue);
        return await repository.GetBetweenAsync(
            query.UserId,
            PersonalHubTime.LocalStartOfDayUtc(localStart, timeZoneId),
            PersonalHubTime.LocalStartOfDayUtc(localStart.AddDays(1), timeZoneId),
            cancellationToken);
    }
}
