using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Commands.AddTechResource;

public sealed class AddTechResourceCommandHandler(ITechRepository techRepository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(AddTechResourceCommand command, CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var topic = await techRepository.GetTopicWithResourcesAsync(request.TopicId, cancellationToken)
            ?? throw new KeyNotFoundException($"Topic not found: {request.TopicId}");

        var res = new TechResource
        {
            TopicId = request.TopicId,
            Title = request.Title,
            Url = request.Url,
            Type = request.Type
        };

        topic.AddResource(res);
        techRepository.AddResource(res);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
