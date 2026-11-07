using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.DailyTimeline;

public sealed class DailyTimelineDay : AggregateRoot<DailyTimelineDayId>
{
    public static readonly TimeOnly DefaultWakeTime = new(7, 0);
    public static readonly TimeOnly DefaultSleepTime = new(23, 0);
    public const int MaxNoteLength = 500;

    private readonly List<DailyTimelineActivity> _activities = [];
    private List<Guid> _handledRecurringPlanIds = [];

    private DailyTimelineDay() { }
    private DailyTimelineDay(DailyTimelineDayId id) : base(id) { }
    public string UserId { get; private set; } = string.Empty;
    public DateOnly Date { get; private set; }
    public TimeOnly WakeTime { get; private set; }
    public TimeOnly SleepTime { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    /// <summary>Her kayıtta artar; istemciler çakışmayı bununla anlar (iyimser eşzamanlılık).</summary>
    public int Version { get; private set; }
    public IReadOnlyList<DailyTimelineActivity> Activities => _activities.AsReadOnly();

    /// <summary>
    /// Bu gün için işlenmiş (tamamlanmış, düzenlenmiş ya da silinmiş) tekrar kuralları; bu güne yeniden eklenmezler.
    /// </summary>
    public IReadOnlyCollection<Guid> HandledRecurringPlanIds => _handledRecurringPlanIds.AsReadOnly();

    // Gün ritüelleri: gerçek uyanış/yatış anı (UTC; WakeTime/SleepTime planlanan aralıktır), ruh hali ve gün sonu notu.
    public DateTime? StartedAt { get; private set; }
    public DateTime? ClosedAt { get; private set; }
    /// <summary>1 (çok kötü) – 5 (çok iyi).</summary>
    public int? Mood { get; private set; }
    public string? Note { get; private set; }

    public static DailyTimelineDay Create(
        DailyTimelineDayId id,
        string userId,
        DateOnly date,
        TimeOnly wakeTime,
        TimeOnly sleepTime,
        IEnumerable<DailyTimelineActivity> activities,
        DateTime updatedAt)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("A daily timeline day must have an identity.", nameof(id));

        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentNullException.ThrowIfNull(activities);

        var day = new DailyTimelineDay(id)
        {
            UserId = userId,
            Date = date
        };
        day.Replace(wakeTime, sleepTime, activities, updatedAt);
        return day;
    }

    public static DailyTimelineDay CreateEmpty(DailyTimelineDayId id, string userId, DateOnly date, DateTime updatedAt) =>
        Create(id, userId, date, DefaultWakeTime, DefaultSleepTime, [], updatedAt);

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
                _activities.Remove(existing);
        }

        foreach (var activity in incoming.Values)
            AddActivity(activity, updatedAt);

        MarkRecurringHandled(Activities.Where(activity => activity.RecurringPlanId.HasValue).Select(activity => activity.RecurringPlanId!.Value));
    }

    public void AddActivity(DailyTimelineActivity activity, DateTime updatedAt)
    {
        ArgumentNullException.ThrowIfNull(activity);
        if (Activities.Any(existing => existing.Id == activity.Id))
            throw new ArgumentException("Activity ID already exists in this day.", nameof(activity));
        activity.AttachTo(Id);
        _activities.Add(activity);
        if (activity.RecurringPlanId.HasValue) MarkRecurringHandled([activity.RecurringPlanId.Value]);
        UpdatedAt = updatedAt;
    }

    public bool RemoveActivity(DailyTimelineActivityId activityId, DateTime updatedAt)
    {
        var activity = Activities.FirstOrDefault(existing => existing.Id == activityId);
        if (activity is null) return false;
        _activities.Remove(activity);
        UpdatedAt = updatedAt;
        return true;
    }

    /// <summary>
    /// The day no longer belongs to the instance's recurring plan: a completed instance stays as a single plan
    /// (with its content) so history is kept; anything else is removed.
    /// </summary>
    public void ReleaseRecurringInstance(DailyTimelineActivity instance, DateTime updatedAt)
    {
        ArgumentNullException.ThrowIfNull(instance);
        if (instance.Status == DailyTimelineActivityStatus.Completed) instance.LinkToRecurringPlan(null, instance.Content);
        else RemoveActivity(instance.Id, updatedAt);
    }

    /// <summary>Güne başla / Günü kapat bilgilerini birlikte yazar; boş değerler alanı temizler (kapalı gün yeniden açılabilir).</summary>
    public void SetRituals(DateTime? startedAt, DateTime? closedAt, int? mood, string? note, DateTime updatedAt)
    {
        if (mood is < 1 or > 5) throw new ArgumentOutOfRangeException(nameof(mood), "Ruh hali 1 ile 5 arasında olmalıdır.");
        var trimmed = string.IsNullOrWhiteSpace(note) ? null : note.Trim();
        if (trimmed?.Length > MaxNoteLength) throw new ArgumentOutOfRangeException(nameof(note), "Gün notu çok uzun.");
        if (startedAt is { } start && closedAt is { } end && end < start)
            throw new ArgumentException("Günün kapanışı başlangıcından önce olamaz.", nameof(closedAt));
        StartedAt = startedAt;
        ClosedAt = closedAt;
        Mood = mood;
        Note = trimmed;
        UpdatedAt = updatedAt;
    }

    public void MarkRecurringHandled(IEnumerable<Guid> recurringPlanIds)
    {
        var next = _handledRecurringPlanIds.Union(recurringPlanIds).ToList();
        // Yeni liste ataması, EF'nin değer dönüştürülmüş koleksiyon değişikliğini kesin algılaması içindir.
        if (next.Count != _handledRecurringPlanIds.Count) _handledRecurringPlanIds = next;
    }

    /// <summary>Kalıcılık katmanı her kayıttan önce çağırır.</summary>
    public void IncrementVersion() => Version++;

    public bool IsRecurringHandled(Guid recurringPlanId) => HandledRecurringPlanIds.Contains(recurringPlanId);
}
