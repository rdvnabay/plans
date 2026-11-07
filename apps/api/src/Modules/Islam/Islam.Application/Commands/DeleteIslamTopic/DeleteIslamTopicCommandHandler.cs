using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Application.Commands.DeleteIslamTopic;

internal sealed class DeleteIslamTopicCommandHandler(
    IIslamCategoryRepository repository,
    IIslamUnitOfWork unitOfWork) : ICommandHandler<DeleteIslamTopicCommand>
{
    public async Task HandleAsync(
        DeleteIslamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var categoryId = new IslamCategoryId(command.CategoryId);
        var topicId = new IslamTopicId(command.TopicId);

        var category = await repository.GetTrackedWithTopicsAsync(categoryId, cancellationToken)
            ?? throw new UseCaseException(IslamErrors.CategoryNotFound);

        if (category.Topics.All(topic => topic.Id != topicId))
        {
            throw new UseCaseException(IslamErrors.TopicNotFound);
        }

        category.RemoveTopic(topicId);

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
