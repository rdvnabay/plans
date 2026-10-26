using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Application.Commands.DeleteIslamTopic;

public sealed class DeleteIslamTopicCommandHandler(IIslamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(
        DeleteIslamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var category = await repository.GetCategoryWithTopicsAsync(command.CategoryId, cancellationToken)
            ?? throw new KeyNotFoundException($"Category not found: {command.CategoryId}");
        category.RemoveTopic(command.TopicId);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
