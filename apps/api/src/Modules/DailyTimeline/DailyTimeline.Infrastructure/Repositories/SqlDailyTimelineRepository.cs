using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Repositories;

public sealed class SqlDailyTimelineRepository(PersonalHubDbContext context) : IDailyTimelineRepository
{
    public Task<DailyTimelineDay?> GetAsync(string userId, DateOnly date, CancellationToken cancellationToken = default) =>
        context.DailyTimelineDays
            .Include(day => day.Activities)
            .FirstOrDefaultAsync(day => day.UserId == userId && day.Date == date, cancellationToken);

    public void Add(DailyTimelineDay day) => context.DailyTimelineDays.Add(day);
}
