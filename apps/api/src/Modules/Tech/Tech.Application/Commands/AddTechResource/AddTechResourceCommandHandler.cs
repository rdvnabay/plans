using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechResource;

public sealed class AddTechResourceCommandHandler : ICommandHandler<AddTechResourceCommand>
{
    private readonly ITechCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    public AddTechResourceCommandHandler(
        ITechCurriculumRepository repository,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    public async Task HandleAsync(
        AddTechResourceCommand command,
        CancellationToken cancellationToken = default)
    {
        var phase = await _repository.GetByTopicIdAsync(command.TopicId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.TopicNotFound);

        var resource = TechResource.Create(
            Guid.CreateVersion7(),
            command.TopicId,
            command.Title,
            command.Url,
            command.Type,
            _timeProvider.GetUtcNow().UtcDateTime);

        phase.AddResource(command.TopicId, resource);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
