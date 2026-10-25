namespace PersonalHub.Modules.Exams.Application.Abstractions;

public interface IExamTimeZoneProvider
{
    Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default);
}
