using System.Threading.Channels;
using MimeKit;

namespace PersonalHub.Api.Identity.Auth.Email;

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

public sealed class AccountEmailDispatcher(
    AccountEmailQueue queue,
    IEmailTransport transport,
    AccountEmailOptions options,
    ILogger<AccountEmailDispatcher> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var email in queue.Reader.ReadAllAsync(stoppingToken))
        {
            try
            {
                using var message = new MimeMessage();
                message.From.Add(new MailboxAddress(options.FromName, options.FromAddress));
                message.To.Add(MailboxAddress.Parse(email.To));
                message.Subject = email.Subject;
                message.Body = new TextPart("plain") { Text = email.Text };
                await transport.SendAsync(message, stoppingToken);
            }
            catch (Exception exception) when (exception is not OperationCanceledException)
            {
                // Never log the recipient or the code.
                logger.LogError("Account e-mail delivery failed: {ErrorType}", exception.GetType().Name);
            }
        }
    }
}
