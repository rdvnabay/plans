using PersonalHub.Application.Modules.Islam.Contracts;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Islam.Topics;

public sealed class AddIslamTopicCommandHandler(IIslamRepository repository)
{
    public async Task<IslamTopic> HandleAsync(
        AddIslamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var category = await repository.GetCategoryWithTopicsAsync(command.CategoryId, cancellationToken)
            ?? throw new KeyNotFoundException($"Category not found: {command.CategoryId}");
        var request = command.Request;
        var topic = category.AddTopic(request.Title, request.Description ?? string.Empty, request.Order);
        await repository.SaveChangesAsync(cancellationToken);
        return topic;
    }
}
