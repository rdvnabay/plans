using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Options;

namespace PersonalHub.Tests.Auth;

public sealed class AccountEmailOptionsTests
{
    [Fact]
    public void InvalidFromAddressFailsStartup()
    {
        using var factory = new AuthApiFactory().WithWebHostBuilder(builder =>
            builder.UseSetting("Auth:Email:FromAddress", "not-an-address"));

        var error = Assert.Throws<OptionsValidationException>(() => factory.CreateClient());
        Assert.Contains("Auth:Email:FromAddress", error.Message, StringComparison.Ordinal);
    }

    [Fact]
    public void SmtpPortOutOfRangeFailsStartup()
    {
        using var factory = new AuthApiFactory().WithWebHostBuilder(builder =>
        {
            builder.UseSetting("Auth:Email:Mode", "Smtp");
            builder.UseSetting("Auth:Email:Smtp:Host", "smtp.example.com");
            builder.UseSetting("Auth:Email:Smtp:Port", "70000");
        });

        var error = Assert.Throws<OptionsValidationException>(() => factory.CreateClient());
        Assert.Contains("Auth:Email:Smtp:Port", error.Message, StringComparison.Ordinal);
    }
}
