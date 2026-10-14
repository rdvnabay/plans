using PersonalHub.Domain.Enums;

namespace PersonalHub.Domain.Entities;

public sealed class DailyTimelineDay
{
    private DailyTimelineDay() { }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public DateOnly Date { get; private set; }
    public TimeOnly WakeTime { get; private set; }
    public TimeOnly SleepTime { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    public List<DailyTimelineActivity> Activities { get; private set; } = [];

    public static DailyTimelineDay Create(
        string userId,
        DateOnly date,
        TimeOnly wakeTime,
        TimeOnly sleepTime,
        IEnumerable<DailyTimelineActivity> activities,
        DateTime updatedAt)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentNullException.ThrowIfNull(activities);

        var day = new DailyTimelineDay
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Date = date
        };
        day.Replace(wakeTime, sleepTime, activities, updatedAt);
        return day;
    }

    public void Replace(
        TimeOnly wakeTime,
        TimeOnly sleepTime,
        IEnumerable<DailyTimelineActivity> activities,
        DateTime updatedAt)
    {
        ArgumentNullException.ThrowIfNull(activities);
        WakeTime = wakeTime;
        SleepTime = sleepTime;
        UpdatedAt = updatedAt;

        var incoming = activities.ToDictionary(activity => activity.Id);
        foreach (var existing in Activities.ToList())
        {
            if (incoming.Remove(existing.Id, out var replacement))
                existing.ReplaceWith(replacement);
            else
                Activities.Remove(existing);
        }

        foreach (var activity in incoming.Values)
        {
            activity.AttachTo(Id);
            Activities.Add(activity);
        }
    }
}

public sealed class DailyTimelineActivity
{
    private DailyTimelineActivity() { }

    public Guid Id { get; private set; }
    public Guid DayId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public DailyTimelineActivityType Type { get; private set; }
    public TimeOnly Start { get; private set; }
    public TimeOnly End { get; private set; }
    public string? Note { get; private set; }
    public Guid? LinkedBookId { get; private set; }
    public string? LinkedBookTitle { get; private set; }
    public string? SourceRecordId { get; private set; }
    public string? SourceModuleKey { get; private set; }
    public DailyTimelineActivityStatus Status { get; private set; }
    public int? PagesRead { get; private set; }

    public static DailyTimelineActivity Create(
        Guid id,
        string title,
        DailyTimelineActivityType type,
        TimeOnly start,
        TimeOnly end,
        string? note,
        Guid? linkedBookId,
        string? linkedBookTitle,
        string? sourceRecordId,
        string? sourceModuleKey,
        DailyTimelineActivityStatus status,
        int? pagesRead)
    {
        if (id == Guid.Empty) throw new ArgumentException("Activity ID is required.", nameof(id));
        ArgumentException.ThrowIfNullOrWhiteSpace(title);
        if (!Enum.IsDefined(type)) throw new ArgumentOutOfRangeException(nameof(type));
        if (!Enum.IsDefined(status)) throw new ArgumentOutOfRangeException(nameof(status));

        return new DailyTimelineActivity
        {
            Id = id,
            Title = title.Trim(),
            Type = type,
            Start = start,
            End = end,
            Note = string.IsNullOrWhiteSpace(note) ? null : note.Trim(),
            LinkedBookId = linkedBookId,
            LinkedBookTitle = string.IsNullOrWhiteSpace(linkedBookTitle) ? null : linkedBookTitle.Trim(),
            SourceRecordId = string.IsNullOrWhiteSpace(sourceRecordId) ? null : sourceRecordId.Trim(),
            SourceModuleKey = string.IsNullOrWhiteSpace(sourceModuleKey) ? null : sourceModuleKey.Trim(),
            Status = status,
            PagesRead = pagesRead
        };
    }

    internal void AttachTo(Guid dayId) => DayId = dayId;

    internal void ReplaceWith(DailyTimelineActivity activity)
    {
        Title = activity.Title;
        Type = activity.Type;
        Start = activity.Start;
        End = activity.End;
        Note = activity.Note;
        LinkedBookId = activity.LinkedBookId;
        LinkedBookTitle = activity.LinkedBookTitle;
        SourceRecordId = activity.SourceRecordId;
        SourceModuleKey = activity.SourceModuleKey;
        Status = activity.Status;
        PagesRead = activity.PagesRead;
    }
}
