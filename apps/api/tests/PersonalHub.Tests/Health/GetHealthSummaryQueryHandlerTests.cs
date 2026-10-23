using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Health.Abstractions;
using PersonalHub.Application.Modules.Health.Contracts;
using PersonalHub.Application.Modules.Health.Queries.GetHealthSummary;
using PersonalHub.Tests.Persistence;

namespace PersonalHub.Tests.Health;

public sealed class GetHealthSummaryQueryHandlerTests
{
    [Fact]
    public async Task HandleAsyncDefaultsToLast30DaysInUsersTimeZone()
    {
        // 22:30 UTC on 17 October is already 18 October in Istanbul (UTC+3).
        var time = new FixedTimeProvider(new DateTimeOffset(2026, 10, 17, 22, 30, 0, TimeSpan.Zero));
        var reader = new RecordingReader();
        var handler = new GetHealthSummaryQueryHandler(reader, new FixedTimeZone("Europe/Istanbul"), time);

        var summary = await handler.HandleAsync(new GetHealthSummaryQuery("user-1", null, null));

        Assert.Equal((new DateOnly(2026, 9, 19), new DateOnly(2026, 10, 18)), reader.RequestedRange);
        Assert.Equal(8000, summary.StepGoal);
    }

    private sealed class FixedTimeZone(string timeZoneId) : IUserTimeZoneProvider
    {
        public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) => Task.FromResult(timeZoneId);
    }

    private sealed class RecordingReader : IHealthSummaryReader
    {
        public (DateOnly From, DateOnly To) RequestedRange { get; private set; }

        public Task<IReadOnlyList<DailyStepCountDto>> GetStepsAsync(string userId, DateOnly from, DateOnly to, CancellationToken cancellationToken = default)
        {
            RequestedRange = (from, to);
            return Task.FromResult<IReadOnlyList<DailyStepCountDto>>([]);
        }

        public Task<IReadOnlyList<WeightMeasurementDto>> GetRecentWeightsAsync(string userId, int limit, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<WeightMeasurementDto>>([]);

        public Task<int?> GetStepGoalAsync(string userId, CancellationToken cancellationToken = default) => Task.FromResult<int?>(null);
    }
}
