using System.Collections.Concurrent;
using System.Text.RegularExpressions;
using MimeKit;
using PersonalHub.Modules.Auth.Infrastructure;

namespace PersonalHub.Tests.Auth;

/// <summary>Captures account e-mails so tests can read the code the user would have received.</summary>
public sealed partial class FakeEmailTransport : IEmailTransport
{
    private readonly ConcurrentQueue<(string To, string Subject, string Body)> messages = new();

    public Task SendAsync(MimeMessage message, CancellationToken cancellationToken)
    {
        messages.Enqueue((message.To.Mailboxes.Single().Address, message.Subject, message.TextBody));
        return Task.CompletedTask;
    }

    public int CountFor(string to) => messages.Count(message => message.To == to);

    /// <summary>Waits for the background dispatcher and returns the newest code sent to <paramref name="to"/> with this subject fragment.</summary>
    public async Task<string> WaitForCodeAsync(string to, string subjectFragment, int previousCount = 0)
    {
        for (var attempt = 0; attempt < 100; attempt++)
        {
            var matches = messages.Where(message => message.To == to && message.Subject.Contains(subjectFragment, StringComparison.Ordinal)).ToList();
            if (matches.Count > previousCount) return CodePattern().Match(matches[^1].Body).Value;
            await Task.Delay(20);
        }
        throw new TimeoutException($"No '{subjectFragment}' e-mail was sent.");
    }

    [GeneratedRegex(@"\b\d{6}\b")]
    private static partial Regex CodePattern();
}
