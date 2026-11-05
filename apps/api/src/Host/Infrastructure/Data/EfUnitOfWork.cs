using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Exceptions;

namespace PersonalHub.Infrastructure.Data;

internal sealed class EfUnitOfWork(PersonalHubDbContext dbContext) : IUnitOfWork
{
    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException exception)
        {
            throw new ConflictException(
                "Kayıt başka bir işlem tarafından değiştirildi. Güncel veriyi yeniden yükleyip tekrar deneyin.",
                exception);
        }
    }
}
