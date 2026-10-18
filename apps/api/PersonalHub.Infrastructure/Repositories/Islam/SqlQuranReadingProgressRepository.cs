using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Islam.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Islam;

public sealed class SqlQuranReadingProgressRepository(PersonalHubDbContext context) : IQuranReadingProgressRepository
{
    public async Task<IReadOnlyList<QuranReadingProgressDay>> GetRangeAsync(string userId, DateOnly from, DateOnly to, CancellationToken cancellationToken = default) =>
        await context.QuranReadingProgressDays.AsNoTracking().Where(item => item.UserId == userId && item.Date >= from && item.Date <= to)
            .OrderBy(item => item.Date).ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<QuranReadingProgressDay>> GetAllAsync(string userId, CancellationToken cancellationToken = default) =>
        await context.QuranReadingProgressDays.AsNoTracking().Where(item => item.UserId == userId)
            .OrderBy(item => item.Date).ToListAsync(cancellationToken);

    public Task<QuranReadingProgressDay?> GetByDateAsync(string userId, DateOnly date, CancellationToken cancellationToken = default) =>
        context.QuranReadingProgressDays.FirstOrDefaultAsync(item => item.UserId == userId && item.Date == date, cancellationToken);

    public Task<QuranReadingProgressDay?> GetByIdAsync(string userId, Guid id, CancellationToken cancellationToken = default) =>
        context.QuranReadingProgressDays.FirstOrDefaultAsync(item => item.UserId == userId && item.Id == id, cancellationToken);

    public async Task AddAsync(QuranReadingProgressDay record, CancellationToken cancellationToken = default) =>
        await context.QuranReadingProgressDays.AddAsync(record, cancellationToken);

    public Task SaveAsync(CancellationToken cancellationToken = default) => context.SaveChangesAsync(cancellationToken);

    public async Task DeleteAsync(QuranReadingProgressDay record, CancellationToken cancellationToken = default)
    {
        context.QuranReadingProgressDays.Remove(record);
        await context.SaveChangesAsync(cancellationToken);
    }
}
