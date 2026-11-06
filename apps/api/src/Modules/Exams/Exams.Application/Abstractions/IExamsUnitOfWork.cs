namespace PersonalHub.Modules.Exams.Application.Abstractions;

public interface IExamsUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
