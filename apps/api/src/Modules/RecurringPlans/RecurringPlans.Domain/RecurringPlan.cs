using System.Security.Cryptography;
using System.Text;
using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.RecurringPlans.Domain;

/// <summary>
/// Haftanın seçili günlerinde kendiliğinden görünen plan kuralı. Kural günlere yazılmaz; gün okunurken
/// <see cref="CreateInstance"/> ile örneklenir. Bir örnek tamamlanınca, düzenlenince ya da silinince o gün için
/// kalıcılaşır ve ilgili günün işlenen tekrar kuralları listesine eklenir.
/// </summary>
internal sealed class RecurringPlan : AggregateRoot<RecurringPlanId>
{
    private RecurringPlan()
    {
    }

    private RecurringPlan(
        RecurringPlanId id,
        string userId,
        DateOnly startDate,
        DateTime createdAt) : base(id)
    {
        UserId = userId;
        StartDate = startDate;
        CreatedAt = createdAt;
    }

    public string UserId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public RecurringPlanActivityType Type { get; private set; }
    public TimeOnly? Start { get; private set; }
    public TimeOnly? End { get; private set; }
    public string? Note { get; private set; }
    public Guid? LinkedBookId { get; private set; }
    public string? LinkedBookTitle { get; private set; }
    public string? SourceRecordId { get; private set; }
    public string? SourceModuleKey { get; private set; }
    public string? SourceLabel { get; private set; }
    public string? ExamType { get; private set; }
    public RecurringPlanTargetUnit? TargetUnit { get; private set; }
    public int? TargetValue { get; private set; }
    /// <summary>Gösterilen kategori (ör. "Kitaplar", "Genel").</summary>
    public string? Category { get; private set; }
    /// <summary>ISO hafta günleri bit maskesi: Pazartesi = 1 &lt;&lt; 0 … Pazar = 1 &lt;&lt; 6.</summary>
    public int WeekdayMask { get; private set; }
    /// <summary>İlk geçerli gün; öncesindeki günlere eklenmez.</summary>
    public DateOnly StartDate { get; private set; }
    /// <summary>Varsa son geçerli gün.</summary>
    public DateOnly? EndDate { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public RecurringPlanContent Content => new(
        Title,
        Type,
        Start,
        End,
        Note,
        LinkedBookId,
        LinkedBookTitle,
        SourceRecordId,
        SourceModuleKey,
        SourceLabel,
        ExamType,
        TargetUnit,
        TargetValue,
        Category);

    public IReadOnlyList<int> Weekdays => Enumerable.Range(1, 7).Where(day => (WeekdayMask & (1 << (day - 1))) != 0).ToList();

    public static RecurringPlan Create(
        RecurringPlanId id,
        string userId,
        RecurringPlanContent content,
        IEnumerable<int> weekdays,
        DateOnly startDate,
        DateOnly? endDate,
        DateTime now)
    {
        if (id.Value == Guid.Empty)
        {
            throw new ArgumentException("A recurring plan must have an identity.", nameof(id));
        }

        ArgumentException.ThrowIfNullOrWhiteSpace(userId);

        var plan = new RecurringPlan(
            id,
            userId,
            startDate,
            now);

        plan.Update(content, weekdays, now);
        plan.SetEndDate(endDate, now);
        return plan;
    }

    public void Update(
        RecurringPlanContent content,
        IEnumerable<int> weekdays,
        DateTime now)
    {
        ArgumentNullException.ThrowIfNull(content);
        var mask = ToMask(weekdays);
        if (mask == 0)
        {
            throw new ArgumentException("At least one weekday is required.", nameof(weekdays));
        }

        var normalized = content.Normalize();
        Title = normalized.Title;
        Type = normalized.Type;
        Start = normalized.Start;
        End = normalized.End;
        Note = normalized.Note;
        LinkedBookId = normalized.LinkedBookId;
        LinkedBookTitle = normalized.LinkedBookTitle;
        SourceRecordId = normalized.SourceRecordId;
        SourceModuleKey = normalized.SourceModuleKey;
        SourceLabel = normalized.SourceLabel;
        ExamType = normalized.ExamType;
        TargetUnit = normalized.TargetUnit;
        TargetValue = normalized.TargetValue;
        Category = normalized.Category;
        WeekdayMask = mask;
        UpdatedAt = now;
    }

    public void SetEndDate(
        DateOnly? endDate,
        DateTime now)
    {
        if (endDate < StartDate)
        {
            throw new ArgumentException("End date cannot be before start date.", nameof(endDate));
        }

        EndDate = endDate;
        UpdatedAt = now;
    }

    public bool AppliesOn(DateOnly date) =>
        date >= StartDate &&
        (EndDate is null || date <= EndDate) &&
        (WeekdayMask & (1 << (IsoWeekday(date) - 1))) != 0;

    /// <summary>Kuralın o günkü örneği. Kimlik kural + tarihten türetilir; aynı gün her okumada aynıdır.</summary>
    public RecurringPlanOccurrence CreateInstance(DateOnly date) =>
        new(
            InstanceId(Id.Value, date),
            Id.Value,
            Title,
            Type,
            Start,
            End,
            Note,
            LinkedBookId,
            LinkedBookTitle,
            SourceRecordId,
            SourceModuleKey,
            SourceLabel,
            ExamType,
            TargetUnit,
            TargetValue,
            Category);

    public static Guid InstanceId(
        RecurringPlanId recurringPlanId,
        DateOnly date) =>
        InstanceId(recurringPlanId.Value, date);

    public static Guid InstanceId(
        Guid recurringPlanId,
        DateOnly date)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes($"{recurringPlanId:N}:{date:yyyy-MM-dd}"));
        return new Guid(bytes.AsSpan(0, 16));
    }

    public static int IsoWeekday(DateOnly date) => date.DayOfWeek == DayOfWeek.Sunday ? 7 : (int)date.DayOfWeek;

    private static int ToMask(IEnumerable<int> weekdays)
    {
        ArgumentNullException.ThrowIfNull(weekdays);
        var mask = 0;
        foreach (var day in weekdays)
        {
            if (day is < 1 or > 7)
            {
                throw new ArgumentOutOfRangeException(nameof(weekdays), "Weekdays must be between 1 and 7.");
            }

            mask |= 1 << (day - 1);
        }

        return mask;
    }
}
