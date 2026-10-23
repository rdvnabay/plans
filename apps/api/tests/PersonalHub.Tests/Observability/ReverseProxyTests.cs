using System.Net;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using PersonalHub.Api.Configuration;

namespace PersonalHub.Tests.Observability;

public sealed class ReverseProxyTests
{
    private static readonly IPAddress Proxy = IPAddress.Parse("10.0.0.5");
    private static readonly IPAddress Client = IPAddress.Parse("203.0.113.7");

    [Fact]
    public async Task ConfiguredProxyRestoresClientIpAndScheme()
    {
        var context = await ForwardAsync(new() { ["ReverseProxy:KnownNetworks:0"] = "10.0.0.0/24" }, remote: Proxy);

        Assert.Equal(Client, context.Connection.RemoteIpAddress);
        Assert.True(context.Request.IsHttps);
    }

    [Fact]
    public async Task UnlistedProxyCannotSpoofClientIp()
    {
        var context = await ForwardAsync(new() { ["ReverseProxy:KnownProxies:0"] = "10.0.0.9" }, remote: Proxy);

        Assert.Equal(Proxy, context.Connection.RemoteIpAddress);
        Assert.False(context.Request.IsHttps);
    }

    [Fact]
    public async Task WithoutConfigurationOnlyLoopbackIsTrusted()
    {
        var remoteContext = await ForwardAsync([], remote: Proxy);
        var loopbackContext = await ForwardAsync([], remote: IPAddress.Loopback);

        Assert.Equal(Proxy, remoteContext.Connection.RemoteIpAddress);
        Assert.Equal(Client, loopbackContext.Connection.RemoteIpAddress);
    }

    [Fact]
    public void InvalidNetworkFailsValidation()
    {
        var services = CreateServices(new() { ["ReverseProxy:KnownNetworks:0"] = "not-a-cidr" });

        Assert.Throws<OptionsValidationException>(() => services.GetRequiredService<IOptions<ReverseProxyOptions>>().Value);
    }

    private static async Task<HttpContext> ForwardAsync(Dictionary<string, string?> settings, IPAddress remote)
    {
        var options = CreateServices(settings).GetRequiredService<IOptions<ForwardedHeadersOptions>>();
        var middleware = new ForwardedHeadersMiddleware(_ => Task.CompletedTask, NullLoggerFactory.Instance, options);
        var context = new DefaultHttpContext();
        context.Connection.RemoteIpAddress = remote;
        context.Request.Scheme = "http";
        context.Request.Headers["X-Forwarded-For"] = Client.ToString();
        context.Request.Headers["X-Forwarded-Proto"] = "https";

        await middleware.Invoke(context);
        return context;
    }

    private static ServiceProvider CreateServices(Dictionary<string, string?> settings)
    {
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(settings).Build();
        return new ServiceCollection().AddPersonalHubReverseProxy(configuration).BuildServiceProvider();
    }
}
