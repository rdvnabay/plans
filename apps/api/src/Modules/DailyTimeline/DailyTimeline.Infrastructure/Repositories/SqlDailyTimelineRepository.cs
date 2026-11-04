using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Repositories;

public sealed class SqlDailyTimelineRepository(PersonalHubDbContext context) : IDailyTimelineRepository, IDailyTimelineReadRepository
{
    public Task<DailyTimelineDay?> GetAsync(string userId, DateOnly date, CancellationToken cancellationToken = default) =>
        context.DailyTimelineDays
            .Include(day => day.Activities)
            .FirstOrDefaultAsync(day => day.UserId == userId && day.Date == date, cancellationToken);

    public Task<DailyTimelineDay?> GetForReadAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default) =>
        context.DailyTimelineDays
            .AsNoTracking()
            .Include(day => day.Activities)
            .FirstOrDefaultAsync(
                day => day.UserId == userId && day.Date == date,
                cancellationToken);

    public void Add(DailyTimelineDay day) => context.DailyTimelineDays.Add(day);
}
