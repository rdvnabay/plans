namespace PersonalHub.Modules.Books.Application.Abstractions;

public interface IBooksUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
