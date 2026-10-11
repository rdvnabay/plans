using PersonalHub.Domain.Entities;
using PersonalHub.Infrastructure.Repositories;

namespace PersonalHub.Tests.Ownership;

public sealed class InMemorySportRepositoryTests
{
    [Fact]
    public async Task GetSessionById_ReturnsNullForDifferentOwner()
    {
        var repository = new InMemorySportRepository();
        var ownerSessions = (await repository.GetAllSessionsAsync("demo_user")).ToArray();

        Assert.NotEmpty(ownerSessions);
        Assert.Null(await repository.GetSessionByIdAsync(ownerSessions[0].Id, "another-user"));
    }

    [Fact]
    public async Task GetAllSessions_ReturnsOnlyRequestedUsersData()
    {
        var repository = new InMemorySportRepository();
        var otherUserSession = SportSession.Record(
            "another-user", "Yürüyüş", 20, null, null, null, DateTime.UtcNow);
        await repository.AddSessionAsync(otherUserSession);

        var sessions = (await repository.GetAllSessionsAsync("demo_user")).ToArray();

        Assert.NotEmpty(sessions);
        Assert.All(sessions, session => Assert.Equal("demo_user", session.UserId));
    }

    [Fact]
    public async Task DeleteSession_DoesNotDeleteAnotherUsersSession()
    {
        var repository = new InMemorySportRepository();
        var ownerSessions = (await repository.GetAllSessionsAsync("demo_user")).ToArray();
        var session = ownerSessions[0];

        await repository.DeleteSessionAsync(session.Id, "another-user");

        Assert.NotNull(await repository.GetSessionByIdAsync(session.Id, "demo_user"));
    }
}
