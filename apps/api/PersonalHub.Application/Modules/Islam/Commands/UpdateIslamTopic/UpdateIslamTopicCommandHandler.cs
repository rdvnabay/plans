using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Islam.Abstractions;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Application.Modules.Islam.Commands.UpdateIslamTopic;

public sealed class UpdateIslamTopicCommandHandler(IIslamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<IslamTopic> HandleAsync(
        UpdateIslamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var category = await repository.GetCategoryWithTopicsAsync(command.CategoryId, cancellationToken)
            ?? throw new KeyNotFoundException($"Category not found: {command.CategoryId}");
        var request = command.Request;
        var topic = category.UpdateTopic(
            command.TopicId,
            request.Title,
            request.Description ?? string.Empty,
            request.Order);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return topic;
    }
}
