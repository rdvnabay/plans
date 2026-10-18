using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Options;

namespace PersonalHub.Tests.Auth;

public sealed class FrontendCorsTests
{
    private const string AllowedOrigin = "https://app.example.com";

    [Fact]
    public async Task PreflightFromConfiguredOriginIsAllowed()
    {
        using var factory = CreateFactory(AllowedOrigin);

        using var response = await SendPreflightAsync(factory, AllowedOrigin);

        Assert.Equal(AllowedOrigin, Assert.Single(response.Headers.GetValues("Access-Control-Allow-Origin")));
    }

    [Fact]
    public async Task PreflightFromOtherOriginIsNotAllowed()
    {
        using var factory = CreateFactory(AllowedOrigin);

        using var response = await SendPreflightAsync(factory, "https://evil.example.com");

        Assert.False(response.Headers.Contains("Access-Control-Allow-Origin"));
    }

    [Fact]
    public void WildcardOriginFailsStartup()
    {
        using var factory = CreateFactory("*");

        Assert.Throws<OptionsValidationException>(() => factory.CreateClient());
    }

    private static Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactory<Program> CreateFactory(string origin) =>
        new AuthApiFactory().WithWebHostBuilder(builder => builder.UseSetting("Cors:AllowedOrigins:0", origin));

    private static Task<HttpResponseMessage> SendPreflightAsync(Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactory<Program> factory, string origin)
    {
        var request = new HttpRequestMessage(HttpMethod.Options, "/api/v1/goals");
        request.Headers.Add("Origin", origin);
        request.Headers.Add("Access-Control-Request-Method", "GET");
        return factory.CreateClient().SendAsync(request);
    }
}
