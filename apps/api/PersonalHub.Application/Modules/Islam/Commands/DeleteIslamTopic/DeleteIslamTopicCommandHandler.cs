using PersonalHub.Application.Modules.Islam.Abstractions;

namespace PersonalHub.Application.Modules.Islam.Commands.DeleteIslamTopic;

public sealed class DeleteIslamTopicCommandHandler(IIslamRepository repository)
{
    public async Task HandleAsync(
        DeleteIslamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var category = await repository.GetCategoryWithTopicsAsync(command.CategoryId, cancellationToken)
            ?? throw new KeyNotFoundException($"Category not found: {command.CategoryId}");
        category.RemoveTopic(command.TopicId);
        await repository.SaveChangesAsync(cancellationToken);
    }
}
