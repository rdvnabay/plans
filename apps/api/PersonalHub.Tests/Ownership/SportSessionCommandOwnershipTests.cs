using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Sports.Commands.DeleteSportSession;
using PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;
using PersonalHub.Application.Modules.Sports.Contracts;
using PersonalHub.Infrastructure.Repositories;

namespace PersonalHub.Tests.Ownership;

public sealed class SportSessionCommandOwnershipTests
{
    [Fact]
    public async Task UpdateCommandRejectsSessionOwnedByAnotherUser()
    {
        var repository = new InMemorySportRepository();
        var ownerSession = (await repository.GetAllSessionsAsync("demo_user")).First();
        var handler = new UpdateSportSessionCommandHandler(repository, new InMemoryStudySessionRepository(), new InlineTransactionRunner(), TimeProvider.System);
        var command = new UpdateSportSessionCommand(
            "another-user",
            ownerSession.Id,
            new UpdateSportSessionRequest("Bisiklet", 90, 25, 400, "değiştir", DateTime.UtcNow));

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
        var handler = new DeleteSportSessionCommandHandler(repository, new InMemoryStudySessionRepository(), new InlineTransactionRunner());

        await Assert.ThrowsAsync<KeyNotFoundException>(() => handler.HandleAsync(
            new DeleteSportSessionCommand("another-user", ownerSession.Id)));

        Assert.NotNull(await repository.GetSessionByIdAsync(ownerSession.Id, "demo_user"));
    }

    private sealed class InlineTransactionRunner : ITransactionRunner
    {
        public Task ExecuteAsync(Func<CancellationToken, Task> operation, CancellationToken cancellationToken = default) =>
            operation(cancellationToken);
    }
}
