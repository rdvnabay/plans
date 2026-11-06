namespace PersonalHub.Modules.Languages.Application.Abstractions;

public interface ILanguagesUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
