using PersonalHub.Domain.Entities;

namespace PersonalHub.Tests.Domain;

public sealed class SportSessionTests
{
    [Fact]
    public void Record_TrimsUserAndWorkoutFields()
    {
        var session = SportSession.Record("user-1", "  Koşu  ", 30, 5, 250, "  tempo  ", DateTime.UtcNow);

        Assert.Equal("Koşu", session.Branch);
        Assert.Equal("tempo", session.Notes);
        Assert.Equal("user-1", session.UserId);
    }

    [Theory]
    [InlineData(null, "Koşu", 30, null, null)]
    [InlineData("user-1", " ", 30, null, null)]
    [InlineData("user-1", "Koşu", 0, null, null)]
    [InlineData("user-1", "Koşu", 30, -1.0, null)]
    [InlineData("user-1", "Koşu", 30, null, -1)]
    public void Record_RejectsInvalidWorkout(string? userId, string branch, int duration, double? distance, int? calories)
    {
        Assert.ThrowsAny<ArgumentException>(() => SportSession.Record(
            userId!, branch, duration, distance, calories, null, DateTime.UtcNow));
    }

    [Fact]
    public void UpdateDetails_RejectsNegativeDistanceAndKeepsExistingValues()
    {
        var session = SportSession.Record("user-1", "Koşu", 30, 5, 250, null, DateTime.UtcNow);

        Assert.Throws<ArgumentOutOfRangeException>(() => session.UpdateDetails(
            "Bisiklet", 40, -2, 300, null, DateTime.UtcNow));

        Assert.Equal("Koşu", session.Branch);
        Assert.Equal(30, session.DurationMinutes);
        Assert.Equal(5, session.DistanceKm);
    }
}
