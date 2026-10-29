namespace PersonalHub.Modules.Auth.Application.Abstractions;

/// <summary>
/// Queues account e-mails for background delivery. Responses return at the same speed whether or not a
/// message is sent, so timing does not reveal which addresses have accounts.
/// </summary>
/// <remarks>Enqueueing is synchronous; the cancellation token is only part of the port shape.</remarks>
public interface IAccountEmails
{
    Task SendConfirmationAsync(string email, string code, CancellationToken cancellationToken);

    Task SendPasswordResetAsync(string email, string code, CancellationToken cancellationToken);
}
