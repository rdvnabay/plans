using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Tests.Domain;

public sealed class RecurringPlanTests
{
    private static readonly DateTime Now = new(2026, 10, 17, 9, 0, 0, DateTimeKind.Utc);
    private static readonly RecurringPlanContent Running = new(
        "Sabah koşusu",
        RecurringPlanActivityType.Sport,
        new TimeOnly(7, 0),
        new TimeOnly(7, 45));

    [Fact]
    public void AppliesOnlyOnSelectedWeekdaysWithinDateRange()
    {
        var plan = RecurringPlan.Create(
            RecurringPlanId.New(),
            "user",
            Running,
            [1, 3],
            new DateOnly(2026, 10, 19),
            new DateOnly(2026, 10, 28),
            Now);

        Assert.True(plan.AppliesOn(new DateOnly(2026, 10, 19)));
        Assert.False(plan.AppliesOn(new DateOnly(2026, 10, 20)));
        Assert.True(plan.AppliesOn(new DateOnly(2026, 10, 28)));
        Assert.False(plan.AppliesOn(new DateOnly(2026, 11, 2)));
        Assert.False(plan.AppliesOn(new DateOnly(2026, 10, 12)));
        Assert.Equal([1, 3], plan.Weekdays);
    }

    [Fact]
    public void InstanceIdIsStablePerDay()
    {
        var plan = RecurringPlan.Create(
            RecurringPlanId.New(),
            "user",
            Running,
            [7],
            new DateOnly(2026, 10, 19),
            null,
            Now);
        var sunday = new DateOnly(2026, 10, 25);

        var instance = plan.CreateInstance(sunday);

        Assert.Equal(instance.Id, plan.CreateInstance(sunday).Id);
        Assert.NotEqual(instance.Id, plan.CreateInstance(sunday.AddDays(7)).Id);
        Assert.Equal(plan.Id.Value, instance.RecurringPlanId);
        Assert.Equal(new TimeOnly(7, 0), instance.Start);
    }

    [Fact]
    public void RequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => RecurringPlan.Create(
            new RecurringPlanId(Guid.Empty),
            "user",
            Running,
            [1],
            new DateOnly(2026, 10, 19),
            null,
            Now));
    }

    [Fact]
    public void RejectsInvalidWeekdaysAndContent()
    {
        Assert.Throws<ArgumentException>(() => RecurringPlan.Create(
            RecurringPlanId.New(),
            "user",
            Running,
            [],
            new DateOnly(2026, 10, 19),
            null,
            Now));
        Assert.Throws<ArgumentOutOfRangeException>(() => RecurringPlan.Create(
            RecurringPlanId.New(),
            "user",
            Running,
            [0],
            new DateOnly(2026, 10, 19),
            null,
            Now));
        Assert.Throws<ArgumentException>(() => RecurringPlan.Create(
            RecurringPlanId.New(),
            "user",
            Running with { End = null },
            [1],
            new DateOnly(2026, 10, 19),
            null,
            Now));
        Assert.Throws<ArgumentException>(() => RecurringPlan.Create(
            RecurringPlanId.New(),
            "user",
            Running,
            [1],
            new DateOnly(2026, 10, 19),
            new DateOnly(2026, 10, 18),
            Now));
    }

    [Fact]
    public void DayRemembersHandledRulesFromStoredActivities()
    {
        var ruleId = Guid.NewGuid();
        var day = DailyTimelineDay.CreateEmpty(
            DailyTimelineDayId.New(),
            "user",
            new DateOnly(2026, 10, 19),
            Now);

        var content = new PlanContent(
            "Sabah koşusu",
            DailyTimelineActivityType.Sport,
            new TimeOnly(7, 0),
            new TimeOnly(7, 45));
        day.AddActivity(
            DailyTimelineActivity.Create(
                DailyTimelineActivityId.New(),
                content,
                recurringPlanId: ruleId),
            Now);
        day.RemoveActivity(
            day.Activities[0].Id,
            Now);

        Assert.True(day.IsRecurringHandled(ruleId));
    }

    [Fact]
    public void DailyTimelineDayRequiresCallerSuppliedIdentity()
    {
        Assert.Throws<ArgumentException>(() => DailyTimelineDay.CreateEmpty(
            default,
            "user",
            new DateOnly(2026, 10, 19),
            Now));
    }
}
