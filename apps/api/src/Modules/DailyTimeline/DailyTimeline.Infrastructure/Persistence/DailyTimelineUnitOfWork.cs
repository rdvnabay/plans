using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

internal sealed class DailyTimelineUnitOfWork(
    DailyTimelineDbContext dbContext,
    PersonalHubDbContext? hostContext = null) : IDailyTimelineUnitOfWork
{
    // Books ile aynı geçiş deseni: önce modül context'i, sonra host context'te bekleyen değişiklikler
    // (örn. RecurringPlans kuralı) kaydedilir. İki SaveChanges ayrı transaction'dır; modül kaydı
    // başarılı olup host kaydı başarısız olursa modül değişikliği geri alınmaz.
    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await SaveAsync(dbContext, cancellationToken);
        if (hostContext is not null && hostContext.ChangeTracker.HasChanges())
        {
            await SaveAsync(hostContext, cancellationToken);
        }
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
