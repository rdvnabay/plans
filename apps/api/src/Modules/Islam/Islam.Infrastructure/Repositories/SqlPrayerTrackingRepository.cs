using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Islam;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Infrastructure.Repositories;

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

    public void Add(PrayerTrackingDay day) => context.PrayerTrackingDays.Add(day);
}
