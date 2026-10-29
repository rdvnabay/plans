using PersonalHub.BuildingBlocks.Application.Time;

namespace PersonalHub.Tests.Time;

public sealed class PersonalHubTimeTests
{
    [Fact]
    public void LocalDateUsesUserTimezoneAcrossUtcDayBoundary()
    {
        var instant = new DateTime(2026, 1, 1, 21, 30, 0, DateTimeKind.Utc);

        var localDate = PersonalHubTime.LocalDate(instant, "Europe/Istanbul");

        Assert.Equal(new DateTime(2026, 1, 2), localDate);
    }

    [Fact]
    public void LocalDateTreatsUnspecifiedDateTimeAsUtc()
    {
        var instant = new DateTime(2026, 1, 1, 21, 30, 0, DateTimeKind.Unspecified);

        var localDate = PersonalHubTime.LocalDate(instant, "Europe/Istanbul");

        Assert.Equal(new DateTime(2026, 1, 2), localDate);
    }
}
