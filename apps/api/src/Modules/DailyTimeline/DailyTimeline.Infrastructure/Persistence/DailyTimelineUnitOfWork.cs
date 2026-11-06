using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

internal sealed class DailyTimelineUnitOfWork(DailyTimelineDbContext dbContext) : IDailyTimelineUnitOfWork
{
    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await SaveAsync(dbContext, cancellationToken);
    }

    private static async Task SaveAsync(DbContext context, CancellationToken cancellationToken)
    {
        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException exception)
        {
            throw new ConflictException(
                "Kayıt başka bir işlem tarafından değiştirildi. Güncel veriyi yeniden yükleyip tekrar deneyin.",
                exception);
        }
    }
}
