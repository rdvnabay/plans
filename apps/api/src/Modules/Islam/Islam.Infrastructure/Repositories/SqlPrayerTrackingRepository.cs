using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Infrastructure.Persistence;

namespace PersonalHub.Modules.Islam.Infrastructure.Repositories;

internal sealed class SqlPrayerTrackingRepository(IslamDbContext context) : IPrayerTrackingRepository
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
