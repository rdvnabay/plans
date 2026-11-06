using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;
using PersonalHub.Modules.Sports.Contracts;
using PersonalHub.Tests.TestDoubles;

namespace PersonalHub.Tests.Ownership;

public sealed class SportSessionCommandOwnershipTests
{
    [Fact]
    public async Task UpdateCommandRejectsSessionOwnedByAnotherUser()
    {
        var repository = new InMemorySportRepository();
        var ownerSession = (await repository.GetAllSessionsAsync("demo_user")).First();
        var handler = new UpdateSportSessionCommandHandler(repository, new NoOpSportsActivityApi(), new NoOpUnitOfWork(), TimeProvider.System);
        var command = new UpdateSportSessionCommand("another-user", ownerSession.Id.Value, "Bisiklet", 90, 25, 400, "değiştir", DateTime.UtcNow);

        await Assert.ThrowsAsync<KeyNotFoundException>(() => handler.HandleAsync(command));

        var unchanged = await repository.GetSessionByIdAsync(ownerSession.Id, "demo_user");
        Assert.NotNull(unchanged);
        Assert.Equal(ownerSession.Branch, unchanged.Branch);
        Assert.Equal(ownerSession.DurationMinutes, unchanged.DurationMinutes);
    }

    [Fact]
    public async Task DeleteCommandRejectsSessionOwnedByAnotherUser()
    {
        var repository = new InMemorySportRepository();
        var ownerSession = (await repository.GetAllSessionsAsync("demo_user")).First();
        var handler = new DeleteSportSessionCommandHandler(repository, new NoOpSportsActivityApi(), new NoOpUnitOfWork());

        await Assert.ThrowsAsync<KeyNotFoundException>(() => handler.HandleAsync(
            new DeleteSportSessionCommand("another-user", ownerSession.Id.Value)));

        Assert.NotNull(await repository.GetSessionByIdAsync(ownerSession.Id, "demo_user"));
    }

    private sealed class NoOpSportsActivityApi : ISportsActivityApi
    {
        public void AddSportSession(string userId, Guid sessionId, string branch, int durationMinutes, string? notes, DateTime sessionDate, DateTime createdAt) { }
        public Task SyncSportSessionAsync(string userId, Guid sessionId, string branch, int durationMinutes, string? notes, DateTime sessionDate, DateTime updatedAt, CancellationToken cancellationToken = default) => Task.CompletedTask;
        public Task RemoveSportSessionAsync(string userId, Guid sessionId, CancellationToken cancellationToken = default) => Task.CompletedTask;
    }

    private sealed class NoOpUnitOfWork : IUnitOfWork, ISportsUnitOfWork
    {
        public Task SaveChangesAsync(CancellationToken cancellationToken = default) => Task.CompletedTask;
    }
}
