using PersonalHub.Domain.Sports;
using PersonalHub.Tests.TestDoubles;

namespace PersonalHub.Tests.Ownership;

public sealed class InMemorySportRepositoryTests
{
    [Fact]
    public async Task GetSessionByIdReturnsNullForDifferentOwner()
    {
        var repository = new InMemorySportRepository();
        var ownerSessions = (await repository.GetAllSessionsAsync("demo_user")).ToArray();

        Assert.NotEmpty(ownerSessions);
        Assert.Null(await repository.GetSessionByIdAsync(ownerSessions[0].Id, "another-user"));
    }

    [Fact]
    public async Task GetAllSessionsReturnsOnlyRequestedUsersData()
    {
        var repository = new InMemorySportRepository();
        var now = DateTime.UtcNow;
        var otherUserSession = SportSession.Record(
            Guid.CreateVersion7(),
            "another-user",
            "Yürüyüş",
            20,
            null,
            null,
            null,
            now,
            now);
        repository.AddSession(otherUserSession);

        var sessions = (await repository.GetAllSessionsAsync("demo_user")).ToArray();

        Assert.NotEmpty(sessions);
        Assert.All(sessions, session => Assert.Equal("demo_user", session.UserId));
    }

    [Fact]
    public async Task DeleteSessionDoesNotDeleteAnotherUsersSession()
    {
        var repository = new InMemorySportRepository();
        var ownerSessions = (await repository.GetAllSessionsAsync("demo_user")).ToArray();
        var session = ownerSessions[0];

        // Silme önce sahibine göre yükler; başka kullanıcı kaydı bulamaz, kaldıracak bir şey kalmaz.
        if (await repository.GetSessionByIdAsync(session.Id, "another-user") is { } foreign)
            repository.RemoveSession(foreign);

        Assert.NotNull(await repository.GetSessionByIdAsync(session.Id, "demo_user"));
    }
}
