using PersonalHub.Application.Modules.Tech.Abstractions;
using PersonalHub.Domain.Tech;

namespace PersonalHub.Application.Modules.Tech.Commands.AddTechResource;

public sealed class AddTechResourceCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(AddTechResourceCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        var res = new TechResource
        {
            TopicId = request.TopicId,
            Title = request.Title,
            Url = request.Url,
            Type = request.Type
        };

        await _techRepository.AddResourceAsync(userId, res, cancellationToken);
    }
}
