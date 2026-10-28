using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Infrastructure;

public sealed partial class AccountEmailDispatcher(
    AccountEmailQueue queue,
    IEmailTransport transport,
    IOptions<AuthOptions> options,
    TimeProvider timeProvider,
    ILogger<AccountEmailDispatcher> logger) : BackgroundService
{
    private readonly AccountEmailOptions _email = options.Value.Email;

    // Kept short: the queue is processed sequentially, so retries delay the e-mails waiting behind this one.
    private static readonly TimeSpan[] RetryDelays = [TimeSpan.FromSeconds(2), TimeSpan.FromSeconds(10)];

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var email in queue.Reader.ReadAllAsync(stoppingToken))
            await DeliverAsync(email, stoppingToken);
    }

    internal async Task DeliverAsync(AccountEmail email, CancellationToken cancellationToken)
    {
        for (var attempt = 1; ; attempt++)
        {
            try
            {
                using var message = CreateMessage(email);
                await transport.SendAsync(message, cancellationToken);
                return;
            }
            catch (Exception exception) when (exception is not OperationCanceledException)
            {
                // Never log the recipient or the code; exception messages can contain the recipient address.
                var smtpStatus = (exception as SmtpCommandException)?.StatusCode;
                if (attempt > RetryDelays.Length || !IsTransient(exception))
                {
                    LogDeliveryFailed(exception.GetType().Name, smtpStatus, attempt);
                    return;
                }

                LogDeliveryRetrying(exception.GetType().Name, smtpStatus, attempt);
                await Task.Delay(RetryDelays[attempt - 1], timeProvider, cancellationToken);
            }
        }
    }

    private MimeMessage CreateMessage(AccountEmail email)
    {
        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(_email.FromName, _email.FromAddress));
        message.To.Add(MailboxAddress.Parse(email.To));
        message.Subject = email.Subject;
        message.Body = new TextPart("plain") { Text = email.Text };
        return message;
    }

    /// <summary>Connection, protocol, I/O and SMTP 4xx failures may succeed later; bad addresses or credentials will not.</summary>
    private static bool IsTransient(Exception exception) => exception switch
    {
        SmtpCommandException smtp => (int)smtp.StatusCode is >= 400 and < 500,
        ParseException or AuthenticationException => false,
        _ => true,
    };

    [LoggerMessage(Level = LogLevel.Warning, Message = "Account e-mail delivery attempt {Attempt} failed ({ErrorType}, SMTP {SmtpStatus}); retrying.")]
    private partial void LogDeliveryRetrying(string errorType, SmtpStatusCode? smtpStatus, int attempt);

    [LoggerMessage(Level = LogLevel.Error, Message = "Account e-mail delivery failed after {Attempt} attempt(s) ({ErrorType}, SMTP {SmtpStatus}).")]
    private partial void LogDeliveryFailed(string errorType, SmtpStatusCode? smtpStatus, int attempt);
}
