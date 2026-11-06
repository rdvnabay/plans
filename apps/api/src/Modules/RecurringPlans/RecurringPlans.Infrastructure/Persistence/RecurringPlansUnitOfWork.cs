using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;

internal sealed class RecurringPlansUnitOfWork(
    RecurringPlansDbContext dbContext,
    PersonalHubDbContext? hostContext = null) : IRecurringPlansUnitOfWork
{
    public async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var written = await SaveAsync(dbContext, cancellationToken);
        if (hostContext is not null && hostContext.ChangeTracker.HasChanges())
        {
            written += await SaveAsync(hostContext, cancellationToken);
        }
        return written;
    }

    private static async Task<int> SaveAsync(DbContext context, CancellationToken cancellationToken)
    {
        try
        {
            return await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException exception)
        {
            throw new ConflictException(
                "Kayıt başka bir işlem tarafından değiştirildi. Güncel veriyi yeniden yükleyip tekrar deneyin.",
                exception);
        }
    }
}
