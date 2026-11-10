using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Courses.Domain.Courses;

internal sealed class CourseSettings : AggregateRoot<CourseSettingsId>
{
    public string UserId { get; private set; } = string.Empty;
    public CourseEducationLevel EducationLevel { get; private set; }
    public TimeOnly DayStartTime { get; private set; }
    public int LessonDurationMinutes { get; private set; }
    public int BreakDurationMinutes { get; private set; }
    public int LunchDurationMinutes { get; private set; }
    public int LunchAfterPeriod { get; private set; }
    public int TotalPeriods { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    private CourseSettings() { }

    private CourseSettings(CourseSettingsId id) : base(id) { }

    public static CourseSettings CreateDefault(
        CourseSettingsId id,
        string userId,
        DateTime now)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("Course settings must have an identity.", nameof(id));

        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("Course settings must belong to a user.", nameof(userId));

        var settings = new CourseSettings(id)
        {
            UserId = userId,
            CreatedAt = now
        };

        var defaults = new CourseSettingsDetails(
            CourseEducationLevel.K12,
            new TimeOnly(8, 30),
            LessonDurationMinutes: 40,
            BreakDurationMinutes: 10,
            LunchDurationMinutes: 45,
            LunchAfterPeriod: 4,
            TotalPeriods: 7);

        settings.UpdateDetails(defaults, now);
        return settings;
    }

    public void UpdateDetails(CourseSettingsDetails details, DateTime now)
    {
        ArgumentNullException.ThrowIfNull(details);

        if (!Enum.IsDefined(details.EducationLevel))
            throw new ArgumentOutOfRangeException(nameof(details));

        if (details.LessonDurationMinutes < 15 || details.LessonDurationMinutes > 180)
            throw new ArgumentOutOfRangeException(nameof(details), "Lesson duration must be between 15 and 180 minutes.");

        if (details.BreakDurationMinutes < 0 || details.BreakDurationMinutes > 60)
            throw new ArgumentOutOfRangeException(nameof(details), "Break duration must be between 0 and 60 minutes.");

        if (details.LunchDurationMinutes < 0 || details.LunchDurationMinutes > 120)
            throw new ArgumentOutOfRangeException(nameof(details), "Lunch duration must be between 0 and 120 minutes.");

        if (details.TotalPeriods < 1 || details.TotalPeriods > 14)
            throw new ArgumentOutOfRangeException(nameof(details), "Total periods must be between 1 and 14.");

        if (details.LunchAfterPeriod < 0 || details.LunchAfterPeriod > details.TotalPeriods)
            throw new ArgumentOutOfRangeException(nameof(details), "Lunch period index is out of range.");

        EducationLevel = details.EducationLevel;
        DayStartTime = details.DayStartTime;
        LessonDurationMinutes = details.LessonDurationMinutes;
        BreakDurationMinutes = details.BreakDurationMinutes;
        LunchDurationMinutes = details.LunchDurationMinutes;
        LunchAfterPeriod = details.LunchAfterPeriod;
        TotalPeriods = details.TotalPeriods;
        UpdatedAt = now;
    }

    public CourseSlotTiming CalculatePeriodTiming(int periodIndex)
    {
        if (periodIndex < 1 || periodIndex > TotalPeriods)
            throw new ArgumentOutOfRangeException(nameof(periodIndex), "Period index must be between 1 and total periods.");

        var currentStart = DayStartTime;
        for (var index = 1; index < periodIndex; index++)
        {
            var previousEnd = currentStart.AddMinutes(LessonDurationMinutes);
            var previousIsLunch = LunchAfterPeriod > 0 && index == LunchAfterPeriod && LunchDurationMinutes > 0;
            var previousBreak = previousIsLunch ? LunchDurationMinutes : BreakDurationMinutes;
            currentStart = previousEnd.AddMinutes(previousBreak);
        }

        var end = currentStart.AddMinutes(LessonDurationMinutes);
        var isLast = periodIndex == TotalPeriods;
        var isLunch = !isLast && LunchAfterPeriod > 0 && periodIndex == LunchAfterPeriod && LunchDurationMinutes > 0;
        var breakMinutes = isLast ? 0 : (isLunch ? LunchDurationMinutes : BreakDurationMinutes);

        return new CourseSlotTiming(currentStart, end, breakMinutes, isLunch);
    }
}
