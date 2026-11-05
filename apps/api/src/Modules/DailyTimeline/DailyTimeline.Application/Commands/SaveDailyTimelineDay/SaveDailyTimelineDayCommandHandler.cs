using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;
using PersonalHub.Domain.Abstractions;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;

public sealed class SaveDailyTimelineDayCommandHandler
{
    private readonly IDailyTimelineRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IRecurringPlanSchedule _recurringPlans;
    private readonly TimeProvider _timeProvider;
    private readonly IValidator<SaveDailyTimelineDayRequest> _validator;

    internal SaveDailyTimelineDayCommandHandler(
        IDailyTimelineRepository repository,
        IUnitOfWork unitOfWork,
        IRecurringPlanSchedule recurringPlans,
        TimeProvider timeProvider,
        IValidator<SaveDailyTimelineDayRequest> validator)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _recurringPlans = recurringPlans;
        _timeProvider = timeProvider;
        _validator = validator;
    }

    public async Task<DailyTimelineDayDto> HandleAsync(
        string userId,
        DateOnly date,
        SaveDailyTimelineDayRequest request,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(request, cancellationToken).ConfigureAwait(false);

        var existing = await _repository.GetAsync(userId, date, cancellationToken);
        if (request.ExpectedVersion is { } expected && (existing?.Version ?? 0) != expected)
            throw new ConflictException("Gün başka bir cihazda değişti.");

        var activities = request.Activities.Select(ToEntity).ToList();
        var now = _timeProvider.GetUtcNow().UtcDateTime;
        var wake = PlanContentMapper.ParseTime(request.WakeTime);
        var sleep = PlanContentMapper.ParseTime(request.SleepTime);
        var isNew = existing is null;

        var day = existing ?? DailyTimelineDay.Create(
            Guid.CreateVersion7(),
            userId,
            date,
            wake,
            sleep,
            activities,
            now);

        if (existing is not null)
            day.Replace(wake, sleep, activities, now);

        if (request.HandledRecurringPlanIds is { Count: > 0 } handled)
            day.MarkRecurringHandled(handled);

        if (request.Rituals is { } rituals)
        {
            day.SetRituals(
                AsUtc(rituals.StartedAt),
                AsUtc(rituals.ClosedAt),
                rituals.Mood,
                rituals.Note,
                now);
        }

        day.IncrementVersion();

        if (isNew)
            _repository.Add(day);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var occurrences = await _recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);

        return DailyTimelineDayContractMapper.ToDto(date, day, occurrences)!;
    }

    private static DateTime? AsUtc(DateTime? value) => value?.Kind switch
    {
        null => null,
        DateTimeKind.Utc => value,
        DateTimeKind.Local => value.Value.ToUniversalTime(),
        _ => DateTime.SpecifyKind(value!.Value, DateTimeKind.Utc),
    };

    private static DailyTimelineActivity ToEntity(DailyTimelineActivityRequest request) =>
        DailyTimelineActivity.Create(
            request.Id,
            PlanContentMapper.ToContent(request),
            ParseStatus(request.Status),
            request.PagesRead,
            request.RecurringPlanId);

    internal static DailyTimelineActivityStatus ParseStatus(string? status) =>
        string.Equals(status, nameof(DailyTimelineActivityStatus.Completed), StringComparison.OrdinalIgnoreCase)
            ? DailyTimelineActivityStatus.Completed
            : DailyTimelineActivityStatus.Planned;
}
