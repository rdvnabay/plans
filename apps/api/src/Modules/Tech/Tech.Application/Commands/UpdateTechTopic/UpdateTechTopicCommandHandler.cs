using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Domain.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

public sealed class UpdateTechTopicCommandHandler
{
    private readonly ITechCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    internal UpdateTechTopicCommandHandler(
        ITechCurriculumRepository repository,
        IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<TechTopic> HandleAsync(UpdateTechTopicCommand command, CancellationToken cancellationToken = default)
    {
        var phase = await _repository.GetByIdAsync(command.PhaseId, cancellationToken)
            ?? throw new UseCaseException(TechErrors.PhaseNotFound);

        if (!phase.Topics.Any(topic => topic.Id == command.TopicId))
            throw new UseCaseException(TechErrors.TopicNotFound);

        var topic = phase.ReviseTopic(
            command.TopicId,
            command.Title,
            command.Tag,
            command.Order);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return topic;
    }
}
