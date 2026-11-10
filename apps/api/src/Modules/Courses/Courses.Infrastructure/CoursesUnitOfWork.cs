using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Courses.Application.Abstractions;
using PersonalHub.Modules.Courses.Infrastructure.Persistence;

namespace PersonalHub.Modules.Courses.Infrastructure;

internal sealed class CoursesUnitOfWork(CoursesDbContext dbContext) : ICoursesUnitOfWork
{
    private const int DuplicateKeyInUniqueIndex = 2601;
    private const int UniqueConstraintViolation = 2627;

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateConcurrencyException exception)
        {
            throw new ConflictException(
                "Kayıt başka bir işlem tarafından değiştirildi. Güncel veriyi yeniden yükleyip tekrar deneyin.",
                exception);
        }
        catch (DbUpdateException exception)
            when (exception.InnerException is SqlException { Number: DuplicateKeyInUniqueIndex or UniqueConstraintViolation })
        {
            throw new ConflictException("Aynı kayıt eşzamanlı oluşturuldu.", exception);
        }
    }
}
