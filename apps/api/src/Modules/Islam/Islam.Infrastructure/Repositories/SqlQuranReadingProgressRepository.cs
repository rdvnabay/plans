using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Infrastructure.Persistence;

namespace PersonalHub.Modules.Islam.Infrastructure.Repositories;

internal sealed class SqlQuranReadingProgressRepository(IslamDbContext context) : IQuranReadingProgressRepository
{
    public async Task<IReadOnlyList<QuranReadingProgressDay>> GetRangeAsync(string userId, DateOnly from, DateOnly to, CancellationToken cancellationToken = default) =>
        await context.QuranReadingProgressDays.AsNoTracking().Where(item => item.UserId == userId && item.Date >= from && item.Date <= to)
            .OrderBy(item => item.Date).ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<QuranReadingProgressDay>> GetAllAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.QuranReadingProgressDays.AsNoTracking().Where(item => item.UserId == userId)
            .OrderBy(item => item.Date).ToListAsync(cancellationToken);

    public Task<QuranReadingProgressDay?> GetByDateAsync(string userId, DateOnly date, CancellationToken cancellationToken = default) =>
        context.QuranReadingProgressDays.FirstOrDefaultAsync(item => item.UserId == userId && item.Date == date, cancellationToken);

    public Task<QuranReadingProgressDay?> GetByIdAsync(string userId, QuranReadingProgressDayId id, CancellationToken cancellationToken = default) =>
        context.QuranReadingProgressDays.FirstOrDefaultAsync(item => item.UserId == userId && item.Id == id, cancellationToken);

    public void Add(QuranReadingProgressDay record) => context.QuranReadingProgressDays.Add(record);

    public void Remove(QuranReadingProgressDay record) => context.QuranReadingProgressDays.Remove(record);
}
