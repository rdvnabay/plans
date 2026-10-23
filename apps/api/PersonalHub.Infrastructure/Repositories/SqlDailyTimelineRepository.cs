using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.DailyTimeline.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline.Contracts;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public sealed class SqlDailyTimelineRepository(PersonalHubDbContext context) : IDailyTimelineRepository
{
    public Task<DailyTimelineDay?> GetAsync(string userId, DateOnly date, CancellationToken cancellationToken = default) =>
        context.DailyTimelineDays
            .Include(day => day.Activities)
            .FirstOrDefaultAsync(day => day.UserId == userId && day.Date == date, cancellationToken);

    public void Add(DailyTimelineDay day) => context.DailyTimelineDays.Add(day);
}
