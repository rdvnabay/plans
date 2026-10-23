using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using PersonalHub.Api.HealthChecks;

namespace PersonalHub.Tests.Observability;

public sealed class DatabaseReadinessHealthCheckTests
{
    [Fact]
    public async Task CheckHealthAsyncKeepsFailureCauseWhenDatabaseCheckThrows()
    {
        // No DbContext is registered, so resolving it throws inside the check.
        using var services = new ServiceCollection().BuildServiceProvider();
        var healthCheck = new DatabaseReadinessHealthCheck(services.GetRequiredService<IServiceScopeFactory>());

        var result = await healthCheck.CheckHealthAsync(new HealthCheckContext());

        Assert.Equal(HealthStatus.Unhealthy, result.Status);
        Assert.IsType<InvalidOperationException>(result.Exception);
    }
}
