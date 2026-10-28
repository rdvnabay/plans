using Microsoft.Extensions.Logging;
using MimeKit;

namespace PersonalHub.Modules.Auth.Infrastructure;

public sealed class DisabledEmailTransport(ILogger<DisabledEmailTransport> logger) : IEmailTransport
{
    public Task SendAsync(MimeMessage message, CancellationToken cancellationToken)
    {
        logger.LogWarning("Account e-mail was not sent: Auth:Email delivery is not configured.");
        return Task.CompletedTask;
    }
}
