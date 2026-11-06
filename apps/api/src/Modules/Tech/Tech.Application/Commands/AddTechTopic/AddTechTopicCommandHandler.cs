using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;

public sealed class AddTechTopicCommandHandler : ICommandHandler<AddTechTopicCommand, TechTopic>
{
    private readonly ITechCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public AddTechTopicCommandHandler(
        ITechCurriculumRepository repository,
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<TechTopic> HandleAsync(AddTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var phase = await _repository.GetByIdAsync(command.PhaseId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.PhaseNotFound);

        var topic = TechTopic.Create(
            $"topic_{Guid.CreateVersion7():N}"[..14],
            command.PhaseId,
            command.Title,
            command.Tag,
            command.Order);

        phase.AddTopic(topic);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return topic;
    }
}
