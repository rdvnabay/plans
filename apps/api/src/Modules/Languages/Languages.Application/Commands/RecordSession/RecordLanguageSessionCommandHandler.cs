using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Abstractions;

namespace PersonalHub.Modules.Languages.Application.Commands.RecordSession;

internal sealed class RecordLanguageSessionCommandHandler(
    ILanguagesActivityRepository activityRepository,
    ILanguagesUnitOfWork unitOfWork) : ICommandHandler<RecordLanguageSessionCommand, Guid>
{
    /// <returns>Oluşturulan oturumun kimliği (istemci "Geri al" için kullanır).</returns>
    public async Task<Guid> HandleAsync(
        RecordLanguageSessionCommand command,
        CancellationToken cancellationToken = default)
    {
        var sessionId = activityRepository.AddSession(new LanguagesActivitySession(
            command.UserId,
            command.LanguageCode,
            command.ActivityType,
            command.DurationMinutes,
            command.Notes,
            command.PlanBlockId,
            command.SessionDate));

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return sessionId;
    }
}
