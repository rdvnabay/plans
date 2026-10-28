using MimeKit;

namespace PersonalHub.Modules.Auth.Infrastructure;

/// <summary>Writes each message as an .eml file (open with any mail client). Keeps codes out of logs.</summary>
public sealed class PickupDirectoryEmailTransport(string directory) : IEmailTransport
{
    public async Task SendAsync(MimeMessage message, CancellationToken cancellationToken)
    {
        Directory.CreateDirectory(directory);
        var path = Path.Combine(directory, $"{DateTime.UtcNow:yyyyMMdd-HHmmss}-{Guid.NewGuid():N}.eml");
        await message.WriteToAsync(path, cancellationToken);
    }
}
