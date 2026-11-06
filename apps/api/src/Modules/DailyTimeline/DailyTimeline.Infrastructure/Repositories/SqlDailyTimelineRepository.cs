using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Repositories;

internal sealed class SqlDailyTimelineRepository(DailyTimelineDbContext context) : IDailyTimelineRepository
{
    public Task<DailyTimelineDay?> GetAsync(string userId, DateOnly date, CancellationToken cancellationToken = default) =>
        context.DailyTimelineDays
            .Include(day => day.Activities)
            .FirstOrDefaultAsync(day => day.UserId == userId && day.Date == date, cancellationToken);

    public void Add(DailyTimelineDay day) => context.DailyTimelineDays.Add(day);
}
