using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.DailyTimeline;

public sealed class DailyTimelineActivity : Entity<DailyTimelineActivityId>
{
    private DailyTimelineActivity() { }
    private DailyTimelineActivity(DailyTimelineActivityId id) : base(id) { }
    public DailyTimelineDayId DayId { get; private set; }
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
        DailyTimelineActivityId id,
        PlanContent content,
        DailyTimelineActivityStatus status = DailyTimelineActivityStatus.Planned,
        int? pagesRead = null,
        Guid? recurringPlanId = null)
    {
        if (id.Value == Guid.Empty) throw new ArgumentException("Activity ID is required.", nameof(id));
        ArgumentNullException.ThrowIfNull(content);
        if (!Enum.IsDefined(status)) throw new ArgumentOutOfRangeException(nameof(status));
        if (pagesRead is < 0) throw new ArgumentOutOfRangeException(nameof(pagesRead));

        var activity = new DailyTimelineActivity(id) { Status = status, PagesRead = pagesRead, RecurringPlanId = recurringPlanId };
        activity.Apply(content.Normalize());
        return activity;
    }

    internal void AttachTo(DailyTimelineDayId dayId) => DayId = dayId;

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
