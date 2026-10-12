using PersonalHub.Application.Modules.Tech.Contracts;
using PersonalHub.Domain.Entities;
using PersonalHub.Application.Modules.Tech;

namespace PersonalHub.Application.Modules.Tech.AddTechResourceCommand;

public sealed class AddTechResourceCommandHandler(ITechRepository _techRepository)
{
    public async Task HandleAsync(string userId, CreateTechResourceRequest request, CancellationToken cancellationToken = default)
    {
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
