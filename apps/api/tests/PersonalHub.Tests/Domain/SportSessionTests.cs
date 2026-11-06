using PersonalHub.Domain.Sports;

namespace PersonalHub.Tests.Domain;

public sealed class SportSessionTests
{
    private static readonly DateTime Now = new(2026, 11, 5, 12, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void RecordUsesCallerSuppliedIdentityAndTimestamps()
    {
        var id = SportSessionId.New();
        var session = SportSession.Record(
            id,
            "user-1",
            "  Koşu  ",
            30,
            5,
            250,
            "  tempo  ",
            Now.AddDays(-1),
            Now);

        Assert.Equal(id, session.Id);
        Assert.Equal(Now, session.CreatedAt);
        Assert.Equal(Now.AddDays(-1), session.SessionDate);
        Assert.Equal("Koşu", session.Branch);
        Assert.Equal("tempo", session.Notes);
        Assert.Equal("user-1", session.UserId);
    }

    [Fact]
    public void RecordRejectsEmptyIdentity()
    {
        Assert.Throws<ArgumentException>(() => SportSession.Record(
            new SportSessionId(Guid.Empty),
            "user-1",
            "Koşu",
            30,
            5,
            250,
            null,
            Now,
            Now));
    }

    [Theory]
    [InlineData(null, "Koşu", 30, null, null)]
    [InlineData("user-1", " ", 30, null, null)]
    [InlineData("user-1", "Koşu", 0, null, null)]
    [InlineData("user-1", "Koşu", 30, -1.0, null)]
    [InlineData("user-1", "Koşu", 30, null, -1)]
    public void RecordRejectsInvalidWorkout(string? userId, string branch, int duration, double? distance, int? calories)
    {
        Assert.ThrowsAny<ArgumentException>(() => SportSession.Record(
            SportSessionId.New(),
            userId!,
            branch,
            duration,
            distance,
            calories,
            null,
            Now,
            Now));
    }

    [Fact]
    public void UpdateDetailsRejectsNegativeDistanceAndKeepsExistingValues()
    {
        var session = SportSession.Record(
            SportSessionId.New(),
            "user-1",
            "Koşu",
            30,
            5,
            250,
            null,
            Now,
            Now);

        Assert.Throws<ArgumentOutOfRangeException>(() => session.UpdateDetails(
            "Bisiklet", 40, -2, 300, null, Now));

        Assert.Equal("Koşu", session.Branch);
        Assert.Equal(30, session.DurationMinutes);
        Assert.Equal(5, session.DistanceKm);
    }
}
