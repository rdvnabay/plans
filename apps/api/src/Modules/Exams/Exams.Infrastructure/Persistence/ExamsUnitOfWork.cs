using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Exams.Application.Abstractions;

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence;

internal sealed class ExamsUnitOfWork(
    ExamsDbContext dbContext,
    PersonalHubDbContext? hostContext = null) : IExamsUnitOfWork
{
    // Books ile aynı geçiş deseni: önce modül context'i, sonra host context'te bekleyen değişiklikler
    // kaydedilir. Exams komutları bugün yalnız modül tablolarına yazdığı için pratikte tek SaveChanges
    // çalışır; host fallback geçiş dönemindeki ortak context kullanımları için korunur.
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
