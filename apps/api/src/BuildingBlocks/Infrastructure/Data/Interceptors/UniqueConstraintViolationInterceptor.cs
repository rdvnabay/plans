using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using PersonalHub.BuildingBlocks.Application.Exceptions;

namespace PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;

// Turns a SQL Server unique index or key violation, e.g. two first saves of the same day racing,
// into a ConflictException that the API maps to 409 (DATA-12).
public sealed class UniqueConstraintViolationInterceptor : SaveChangesInterceptor
{
    private const int DuplicateKeyInUniqueIndex = 2601;
    private const int UniqueConstraintViolation = 2627;

    public override void SaveChangesFailed(DbContextErrorEventData eventData) =>
        ThrowIfUniqueViolation(eventData.Exception);

    public override Task SaveChangesFailedAsync(DbContextErrorEventData eventData, CancellationToken cancellationToken = default)
    {
        ThrowIfUniqueViolation(eventData.Exception);
        return Task.CompletedTask;
    }

    private static void ThrowIfUniqueViolation(Exception exception)
    {
        if (exception is DbUpdateException { InnerException: SqlException { Number: DuplicateKeyInUniqueIndex or UniqueConstraintViolation } })
            throw new ConflictException("Aynı kayıt eşzamanlı oluşturuldu.", exception);
    }
}
