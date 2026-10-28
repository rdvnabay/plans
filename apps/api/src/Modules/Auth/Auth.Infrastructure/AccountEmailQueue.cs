using System.Threading.Channels;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Infrastructure;

public sealed record AccountEmail(string To, string Subject, string Text);

/// <summary>
/// Account e-mails are queued and sent in the background. The request returns at the same speed whether or not
/// an e-mail is sent, so response time does not reveal which addresses have accounts, and a slow SMTP relay
/// never blocks sign-in endpoints.
/// </summary>
public sealed class AccountEmailQueue
{
    private readonly Channel<AccountEmail> channel = Channel.CreateBounded<AccountEmail>(new BoundedChannelOptions(500)
    {
        FullMode = BoundedChannelFullMode.DropWrite,
        SingleReader = true,
    });

    public void Enqueue(AccountEmail email) => channel.Writer.TryWrite(email);

    public ChannelReader<AccountEmail> Reader => channel.Reader;

    public static AccountEmail PasswordReset(string to, string code) => new(
        to,
        "İvme şifre sıfırlama kodun",
        $"""
        Merhaba,

        İvme hesabının şifresini sıfırlamak için kodun: {code}

        Kod birkaç dakika geçerlidir; uygulamadaki "Şifremi unuttum" ekranına gir.
        Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin, şifren değişmez.
        """);

    public static AccountEmail ConfirmEmail(string to, string code) => new(
        to,
        "İvme e-posta doğrulama kodun",
        $"""
        Merhaba,

        E-posta adresini doğrulamak için kodun: {code}

        Kodu uygulamada Profil > Hesap bölümüne gir. Kod birkaç dakika geçerlidir.
        Bu hesabı sen oluşturmadıysan bu e-postayı yok sayabilirsin.
        """);
}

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
