using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;
using PersonalHub.Domain.Abstractions;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

/// <summary>
/// Güne tek plan ekleme, düzenleme ve silme. Gün yoksa varsayılan uyanış/yatış saatleriyle oluşturulur.
/// Düzenlenen ya da silinen kimlik henüz kaydedilmemiş bir tekrar örneğiyse örnek o gün için kalıcılaşır.
/// </summary>
public sealed class DailyTimelineActivityCommandHandler
{
    private readonly IDailyTimelineRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IRecurringPlanSchedule _recurringPlans;
    private readonly TimeProvider _timeProvider;
    private readonly IValidator<SaveDailyTimelineActivityRequest> _validator;

    internal DailyTimelineActivityCommandHandler(
        IDailyTimelineRepository repository,
        IUnitOfWork unitOfWork,
        IRecurringPlanSchedule recurringPlans,
        TimeProvider timeProvider,
        IValidator<SaveDailyTimelineActivityRequest> validator)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _recurringPlans = recurringPlans;
        _timeProvider = timeProvider;
        _validator = validator;
    }

    public async Task<(Guid ActivityId, DailyTimelineDayDto Day)> AddAsync(
        string userId,
        DateOnly date,
        SaveDailyTimelineActivityRequest request,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(request, cancellationToken).ConfigureAwait(false);

        var (day, isNew, now) = await LoadAsync(userId, date, cancellationToken);
        var activity = DailyTimelineActivity.Create(
            Guid.CreateVersion7(),
            PlanContentMapper.ToContent(request),
            SaveDailyTimelineDayCommandHandler.ParseStatus(request.Status),
            request.PagesRead);

        day.AddActivity(activity, now);

        return (activity.Id, await SaveAsync(userId, date, day, isNew, cancellationToken));
    }

    public async Task<DailyTimelineDayDto> UpdateAsync(
        string userId,
        DateOnly date,
        Guid activityId,
        SaveDailyTimelineActivityRequest request,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(request, cancellationToken).ConfigureAwait(false);

        var (day, isNew, now) = await LoadAsync(userId, date, cancellationToken);
        var content = PlanContentMapper.ToContent(request);
        var status = SaveDailyTimelineDayCommandHandler.ParseStatus(request.Status);
        var stored = day.Activities.FirstOrDefault(activity => activity.Id == activityId);

        if (stored is not null)
        {
            stored.Update(content, status, request.PagesRead);
        }
        else
        {
            var instance = await FindPendingInstanceAsync(userId, date, day, activityId, cancellationToken)
                ?? throw new UseCaseException(DailyTimelineErrors.ActivityNotFound);

            day.AddActivity(
                DailyTimelineActivity.Create(activityId, content, status, request.PagesRead, instance.RecurringPlanId),
                now);
        }

        return await SaveAsync(userId, date, day, isNew, cancellationToken);
    }

    public async Task<DailyTimelineDayDto> DeleteAsync(
        string userId,
        DateOnly date,
        Guid activityId,
        CancellationToken cancellationToken = default)
    {
        var (day, isNew, now) = await LoadAsync(userId, date, cancellationToken);

        if (!day.RemoveActivity(activityId, now))
        {
            var instance = await FindPendingInstanceAsync(userId, date, day, activityId, cancellationToken)
                ?? throw new UseCaseException(DailyTimelineErrors.ActivityNotFound);

            day.MarkRecurringHandled([instance.RecurringPlanId!.Value]);
        }

        return await SaveAsync(userId, date, day, isNew, cancellationToken);
    }

    private async Task<(DailyTimelineDay Day, bool IsNew, DateTime Now)> LoadAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken)
    {
        var now = _timeProvider.GetUtcNow().UtcDateTime;
        var existing = await _repository.GetAsync(userId, date, cancellationToken);

        return (
            existing ?? DailyTimelineDay.CreateEmpty(Guid.CreateVersion7(), userId, date, now),
            existing is null,
            now);
    }

    private async Task<DailyTimelineActivity?> FindPendingInstanceAsync(
        string userId,
        DateOnly date,
        DailyTimelineDay day,
        Guid activityId,
        CancellationToken cancellationToken)
    {
        var occurrences = await _recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);

        return DailyTimelineDayContractMapper.PendingInstances(date, day, occurrences)
            .FirstOrDefault(activity => activity.Id == activityId);
    }

    private async Task<DailyTimelineDayDto> SaveAsync(
        string userId,
        DateOnly date,
        DailyTimelineDay day,
        bool isNew,
        CancellationToken cancellationToken)
    {
        day.IncrementVersion();

        if (isNew)
            _repository.Add(day);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var occurrences = await _recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);

        return DailyTimelineDayContractMapper.ToDto(date, day, occurrences)!;
    }
}
