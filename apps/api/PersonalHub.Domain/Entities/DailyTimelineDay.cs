using PersonalHub.Domain.Enums;

namespace PersonalHub.Domain.Entities;

public sealed class DailyTimelineDay
{
    public static readonly TimeOnly DefaultWakeTime = new(7, 0);
    public static readonly TimeOnly DefaultSleepTime = new(23, 0);
    public const int MaxNoteLength = 500;

    private DailyTimelineDay() { }

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public DateOnly Date { get; private set; }
    public TimeOnly WakeTime { get; private set; }
    public TimeOnly SleepTime { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    /// <summary>Her kayıtta artar; istemciler çakışmayı bununla anlar (iyimser eşzamanlılık).</summary>
    public int Version { get; private set; }
    public List<DailyTimelineActivity> Activities { get; private set; } = [];

    /// <summary>
    /// Bu gün için işlenmiş (tamamlanmış, düzenlenmiş ya da silinmiş) tekrar kuralları; bu güne yeniden eklenmezler.
    /// </summary>
    public List<Guid> HandledRecurringPlanIds { get; private set; } = [];

    // Gün ritüelleri: gerçek uyanış/yatış anı (UTC; WakeTime/SleepTime planlanan aralıktır), ruh hali ve gün sonu notu.
    public DateTime? StartedAt { get; private set; }
    public DateTime? ClosedAt { get; private set; }
    /// <summary>1 (çok kötü) – 5 (çok iyi).</summary>
    public int? Mood { get; private set; }
    public string? Note { get; private set; }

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

    public static DailyTimelineDay CreateEmpty(string userId, DateOnly date, DateTime updatedAt) =>
        Create(userId, date, DefaultWakeTime, DefaultSleepTime, [], updatedAt);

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
            AddActivity(activity, updatedAt);

        MarkRecurringHandled(Activities.Where(activity => activity.RecurringPlanId.HasValue).Select(activity => activity.RecurringPlanId!.Value));
    }

    public void AddActivity(DailyTimelineActivity activity, DateTime updatedAt)
    {
        ArgumentNullException.ThrowIfNull(activity);
        if (Activities.Any(existing => existing.Id == activity.Id))
            throw new ArgumentException("Activity ID already exists in this day.", nameof(activity));
        activity.AttachTo(Id);
        Activities.Add(activity);
        if (activity.RecurringPlanId.HasValue) MarkRecurringHandled([activity.RecurringPlanId.Value]);
        UpdatedAt = updatedAt;
    }

    public bool RemoveActivity(Guid activityId, DateTime updatedAt)
    {
        var activity = Activities.FirstOrDefault(existing => existing.Id == activityId);
        if (activity is null) return false;
        Activities.Remove(activity);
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
        var next = HandledRecurringPlanIds.Union(recurringPlanIds).ToList();
        // Yeni liste ataması, EF'nin değer dönüştürülmüş koleksiyon değişikliğini kesin algılaması içindir.
        if (next.Count != HandledRecurringPlanIds.Count) HandledRecurringPlanIds = next;
    }

    /// <summary>Kalıcılık katmanı her kayıttan önce çağırır.</summary>
    public void IncrementVersion() => Version++;

    public bool IsRecurringHandled(Guid recurringPlanId) => HandledRecurringPlanIds.Contains(recurringPlanId);
}

public sealed class DailyTimelineActivity
{
    private DailyTimelineActivity() { }

    public Guid Id { get; private set; }
    public Guid DayId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public DailyTimelineActivityType Type { get; private set; }
    /// <summary>Saatli planlarda dolu; "gün içinde" planlarında boş.</summary>
    public TimeOnly? Start { get; private set; }
    public TimeOnly? End { get; private set; }
    public string? Note { get; private set; }
    public Guid? LinkedBookId { get; private set; }
    public string? LinkedBookTitle { get; private set; }
    public string? SourceRecordId { get; private set; }
    public string? SourceModuleKey { get; private set; }
    /// <summary>Bağlı kaydın adı (ör. ders, dil); kayıt silinse de plan okunabilir kalsın diye saklanır.</summary>
    public string? SourceLabel { get; private set; }
    public string? ExamType { get; private set; }
    public PlanTargetUnit? TargetUnit { get; private set; }
    public int? TargetValue { get; private set; }
    /// <summary>Gösterilen kategori (ör. "Kitaplar", "Genel").</summary>
    public string? Category { get; private set; }
    public DailyTimelineActivityStatus Status { get; private set; }
    public int? PagesRead { get; private set; }
    /// <summary>Tekrarlayan bir kuraldan geliyorsa kuralın kimliği.</summary>
    public Guid? RecurringPlanId { get; private set; }

    public PlanContent Content => new(
        Title, Type, Start, End, Note, LinkedBookId, LinkedBookTitle, SourceRecordId, SourceModuleKey,
        SourceLabel, ExamType, TargetUnit, TargetValue, Category);

    public static DailyTimelineActivity Create(
        Guid id,
        PlanContent content,
        DailyTimelineActivityStatus status = DailyTimelineActivityStatus.Planned,
        int? pagesRead = null,
        Guid? recurringPlanId = null)
    {
        if (id == Guid.Empty) throw new ArgumentException("Activity ID is required.", nameof(id));
        ArgumentNullException.ThrowIfNull(content);
        if (!Enum.IsDefined(status)) throw new ArgumentOutOfRangeException(nameof(status));
        if (pagesRead is < 0) throw new ArgumentOutOfRangeException(nameof(pagesRead));

        var activity = new DailyTimelineActivity { Id = id, Status = status, PagesRead = pagesRead, RecurringPlanId = recurringPlanId };
        activity.Apply(content.Normalize());
        return activity;
    }

    internal void AttachTo(Guid dayId) => DayId = dayId;

    internal void ReplaceWith(DailyTimelineActivity activity)
    {
        Apply(activity.Content);
        Status = activity.Status;
        PagesRead = activity.PagesRead;
        RecurringPlanId = activity.RecurringPlanId;
    }

    /// <summary>İçeriği ve durumu değiştirir; tekrar bağlantısı korunur.</summary>
    public void Update(PlanContent content, DailyTimelineActivityStatus status, int? pagesRead)
    {
        ArgumentNullException.ThrowIfNull(content);
        if (!Enum.IsDefined(status)) throw new ArgumentOutOfRangeException(nameof(status));
        if (pagesRead is < 0) throw new ArgumentOutOfRangeException(nameof(pagesRead));
        Apply(content.Normalize());
        Status = status;
        PagesRead = pagesRead;
    }

    /// <summary>Etkinliği başka bir tekrar kuralına bağlar ya da (null ile) tekil plana çevirir.</summary>
    public void LinkToRecurringPlan(Guid? recurringPlanId, PlanContent content)
    {
        ArgumentNullException.ThrowIfNull(content);
        Apply(content.Normalize());
        RecurringPlanId = recurringPlanId;
    }

    private void Apply(PlanContent content)
    {
        Title = content.Title;
        Type = content.Type;
        Start = content.Start;
        End = content.End;
        Note = content.Note;
        LinkedBookId = content.LinkedBookId;
        LinkedBookTitle = content.LinkedBookTitle;
        SourceRecordId = content.SourceRecordId;
        SourceModuleKey = content.SourceModuleKey;
        SourceLabel = content.SourceLabel;
        ExamType = content.ExamType;
        TargetUnit = content.TargetUnit;
        TargetValue = content.TargetValue;
        Category = content.Category;
    }
}
