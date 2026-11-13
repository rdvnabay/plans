using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.Courses.Application.Abstractions;
using PersonalHub.Modules.Courses.Infrastructure.Persistence;

namespace PersonalHub.Modules.Courses.Infrastructure;

internal sealed class CoursesUnitOfWork(CoursesDbContext dbContext) : ICoursesUnitOfWork
{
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
        catch (DbUpdateException exception) when (UniqueConstraintViolationInterceptor.IsUniqueViolation(exception))
        {
            throw new ConflictException("Aynı kayıt eşzamanlı oluşturuldu.", exception);
        }
    }
}
