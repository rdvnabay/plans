using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Sports;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;

public sealed class DeleteSportSessionCommandHandler : ICommandHandler<DeleteSportSessionCommand>
{
    private readonly ISportRepository _sportRepository;
    private readonly ISportsActivityApi _activityApi;
    private readonly ISportsUnitOfWork _unitOfWork;

    internal DeleteSportSessionCommandHandler(
        ISportRepository sportRepository,
        ISportsActivityApi activityApi,
        ISportsUnitOfWork unitOfWork)
    {
        _sportRepository = sportRepository;
        _activityApi = activityApi;
        _unitOfWork = unitOfWork;
    }

    public async Task HandleAsync(
        DeleteSportSessionCommand command,
        CancellationToken cancellationToken = default)
    {
        var session = await _sportRepository.GetSessionByIdAsync(
            new SportSessionId(command.SessionId),
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(SportsErrors.SportSessionNotFound);

        _sportRepository.RemoveSession(session);
        await _activityApi.RemoveSportSessionAsync(
            command.UserId,
            session.Id.Value,
            cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
