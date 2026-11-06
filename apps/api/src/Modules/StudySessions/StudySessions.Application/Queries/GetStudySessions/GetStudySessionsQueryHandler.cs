using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Contracts;
using PersonalHub.Modules.StudySessions.Application.Mapping;
using PersonalHub.Modules.StudySessions.Application.Time;

namespace PersonalHub.Modules.StudySessions.Application.Queries.GetStudySessions;

public sealed class GetStudySessionsQueryHandler(IStudySessionStore store, IStudySessionTimeZoneProvider timeZoneProvider) : IQueryHandler<GetStudySessionsQuery, IEnumerable<StudySessionResponse>>
{
    public async Task<IEnumerable<StudySessionResponse>> HandleAsync(GetStudySessionsQuery query, CancellationToken cancellationToken = default)
    {
        if (query.Date is not { } date)
            return (await store.GetAllAsync(query.UserId, cancellationToken)).Select(StudySessionProjection.ToDto);

        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var localStart = date.ToDateTime(TimeOnly.MinValue);
        var sessions = await store.GetBetweenAsync(
            query.UserId,
            StudySessionsTime.LocalStartOfDayUtc(localStart, timeZoneId),
            StudySessionsTime.LocalStartOfDayUtc(localStart.AddDays(1), timeZoneId),
            cancellationToken);

        return sessions.Select(StudySessionProjection.ToDto);
    }
}
