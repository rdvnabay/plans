using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Islam.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Islam;

public sealed class SqlPrayerTrackingRepository(PersonalHubDbContext context) : IPrayerTrackingRepository
{
    public async Task<IReadOnlyList<PrayerTrackingDay>> GetRangeAsync(
        string userId,
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default) =>
        await context.PrayerTrackingDays
            .AsNoTracking()
            .Where(day => day.UserId == userId && day.Date >= from && day.Date <= to)
            .OrderBy(day => day.Date)
            .ToListAsync(cancellationToken);

    public Task<PrayerTrackingDay?> GetByDateAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default) =>
        context.PrayerTrackingDays
            .FirstOrDefaultAsync(day => day.UserId == userId && day.Date == date, cancellationToken);

    public async Task SaveAsync(PrayerTrackingDay day, bool isNew, CancellationToken cancellationToken = default)
    {
        if (isNew)
            await context.PrayerTrackingDays.AddAsync(day, cancellationToken);

        await context.SaveChangesAsync(cancellationToken);
    }
}
