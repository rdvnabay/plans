using PersonalHub.Modules.Auth.Application.Abstractions;

namespace PersonalHub.Modules.Auth.Infrastructure;

/// <summary>Queues account e-mails for background delivery, so responses return at the same speed either way.</summary>
public sealed class AccountEmails(AccountEmailQueue queue) : IAccountEmails
{
    public Task SendConfirmationAsync(string email, string code, CancellationToken cancellationToken)
    {
        queue.Enqueue(AccountEmailQueue.ConfirmEmail(email, code));
        return Task.CompletedTask;
    }

    public Task SendPasswordResetAsync(string email, string code, CancellationToken cancellationToken)
    {
        queue.Enqueue(AccountEmailQueue.PasswordReset(email, code));
        return Task.CompletedTask;
    }
}
