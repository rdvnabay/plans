using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Modules.StudySessions.Infrastructure.Persistence;

internal sealed class StudySessionsUnitOfWork(StudySessionsDbContext dbContext) : IStudySessionsUnitOfWork
{
    public async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return await SaveAsync(dbContext, cancellationToken);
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
