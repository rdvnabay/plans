namespace PersonalHub.Modules.DailyTimeline.Application.Abstractions;

public interface IDailyTimelineUnitOfWork
{
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
