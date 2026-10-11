using PersonalHub.Application.Interfaces;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Modules.Sports.Commands.ImportHuaweiActivities;
using PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;
using PersonalHub.Domain.Entities;
using PersonalHub.Infrastructure.Repositories;

namespace PersonalHub.Tests.Transactions;

public sealed class HuaweiImportTransactionTests
{
    [Fact]
    public async Task ImportActivities_UsesOneOuterTransactionForTheBatch()
    {
        var transactionRunner = new TrackingTransactionRunner();
        var sportRepository = new InMemorySportRepository();
        var activityRepository = new InMemoryStudySessionRepository();
        var recordHandler = new RecordSportSessionCommandHandler(
            sportRepository, activityRepository, transactionRunner, TimeProvider.System);
        var importHandler = new ImportHuaweiActivitiesCommandHandler(
            recordHandler, transactionRunner, TimeProvider.System);
        var initialSessionCount = (await sportRepository.GetAllSessionsAsync("user-1")).Count();

        var result = await importHandler.HandleAsync(new ImportHuaweiActivitiesCommand(
            "user-1",
            new HuaweiSportImportRequest(
            [
                new("running", 25, null, 4.2, null, 200, null, null),
                new("walking", 30, null, null, 2500, 120, null, null)
            ])));

        Assert.Equal(2, result.Count);
        Assert.Equal(1, transactionRunner.RootTransactionCount);
        Assert.Equal(initialSessionCount + 2,
            (await sportRepository.GetAllSessionsAsync("user-1")).Count());
    }

    private sealed class TrackingTransactionRunner : ITransactionRunner
    {
        private int _depth;

        public int RootTransactionCount { get; private set; }

        public async Task ExecuteAsync(Func<CancellationToken, Task> operation, CancellationToken cancellationToken = default)
        {
            if (_depth > 0)
            {
                await operation(cancellationToken);
                return;
            }

            RootTransactionCount++;
            _depth++;
            try
            {
                await operation(cancellationToken);
            }
            finally
            {
                _depth--;
            }
        }
    }
}
