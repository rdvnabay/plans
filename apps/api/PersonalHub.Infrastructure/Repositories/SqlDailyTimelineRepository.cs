using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.DailyTimeline;
using PersonalHub.Domain.Entities;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public sealed class SqlDailyTimelineRepository(PersonalHubDbContext context) : IDailyTimelineRepository
{
    public Task<DailyTimelineDay?> GetAsync(string userId, DateOnly date, CancellationToken cancellationToken = default) =>
        context.DailyTimelineDays
            .Include(day => day.Activities)
            .FirstOrDefaultAsync(day => day.UserId == userId && day.Date == date, cancellationToken);

    public async Task SaveAsync(DailyTimelineDay day, bool isNew, CancellationToken cancellationToken = default)
    {
        day.IncrementVersion();
        if (isNew)
            await context.DailyTimelineDays.AddAsync(day, cancellationToken);

        await context.SaveChangesAsync(cancellationToken);
    }
}
