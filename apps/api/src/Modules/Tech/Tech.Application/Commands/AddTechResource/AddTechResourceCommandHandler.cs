using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Abstractions;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechResource;

public sealed class AddTechResourceCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(AddTechResourceCommand command, CancellationToken cancellationToken = default)
    {
        var topic = await techRepository.GetTopicWithResourcesAsync(command.TopicId, cancellationToken)
            ?? throw new KeyNotFoundException($"Topic not found: {command.TopicId}");

        var res = new TechResource
        {
            TopicId = command.TopicId,
            Title = command.Title,
            Url = command.Url,
            Type = command.Type
        };

        topic.AddResource(res);
        techRepository.AddResource(res);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
