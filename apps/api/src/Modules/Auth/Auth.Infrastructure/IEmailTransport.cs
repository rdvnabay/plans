using MimeKit;

namespace PersonalHub.Modules.Auth.Infrastructure;

public interface IEmailTransport
{
    Task SendAsync(MimeMessage message, CancellationToken cancellationToken);
}
