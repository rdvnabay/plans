using MailKit.Net.Smtp;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;
using MimeKit;
using PersonalHub.Modules.Auth.Application.Options;
using PersonalHub.Modules.Auth.Infrastructure;

namespace PersonalHub.Tests.Auth;

public sealed class AccountEmailDispatcherTests
{
    private static readonly AccountEmail Email = AccountEmailQueue.PasswordReset("user@example.com", "123456");

    [Fact]
    public async Task DeliverAsyncRetriesTransientFailuresUntilSent()
    {
        var transport = new ScriptedTransport(new IOException("connection reset"), Transient4xx(), null);

        await DeliverAsync(transport);

        Assert.Equal(3, transport.Attempts);
        Assert.Equal(1, transport.Delivered);
    }

    [Fact]
    public async Task DeliverAsyncGivesUpAfterBoundedRetries()
    {
        var transport = new ScriptedTransport(new IOException("1"), new IOException("2"), new IOException("3"), null);

        await DeliverAsync(transport);

        Assert.Equal(3, transport.Attempts);
        Assert.Equal(0, transport.Delivered);
    }

    [Fact]
    public async Task DeliverAsyncDoesNotRetryPermanentFailures()
    {
        var permanent = new SmtpCommandException(SmtpErrorCode.RecipientNotAccepted, SmtpStatusCode.MailboxUnavailable, "rejected");
        var transport = new ScriptedTransport(permanent, null);

        await DeliverAsync(transport);

        Assert.Equal(1, transport.Attempts);
        Assert.Equal(0, transport.Delivered);
    }

    private static SmtpCommandException Transient4xx() =>
        new(SmtpErrorCode.UnexpectedStatusCode, SmtpStatusCode.ServiceNotAvailable, "try later");

    private static async Task DeliverAsync(ScriptedTransport transport)
    {
        var time = new FakeTimeProvider();
        var dispatcher = new AccountEmailDispatcher(
            new AccountEmailQueue(), transport, Options.Create(new AuthOptions()), time, NullLogger<AccountEmailDispatcher>.Instance);

        var delivery = dispatcher.DeliverAsync(Email, CancellationToken.None);
        for (var step = 0; step < 50 && !delivery.IsCompleted; step++)
        {
            time.Advance(TimeSpan.FromSeconds(10));
            await Task.Delay(10);
        }

        Assert.True(delivery.IsCompleted, "Delivery did not finish within the simulated retry window.");
        await delivery;
    }

    private sealed class ScriptedTransport(params Exception?[] outcomes) : IEmailTransport
    {
        private readonly Queue<Exception?> remaining = new(outcomes);

        public int Attempts { get; private set; }
        public int Delivered { get; private set; }

        public Task SendAsync(MimeMessage message, CancellationToken cancellationToken)
        {
            Attempts++;
            var outcome = remaining.Dequeue();
            if (outcome is not null)
                throw outcome;
            Delivered++;
            return Task.CompletedTask;
        }
    }
}
