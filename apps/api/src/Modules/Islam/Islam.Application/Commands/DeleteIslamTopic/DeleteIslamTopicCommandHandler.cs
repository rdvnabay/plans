using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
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
        var category = await repository.GetTrackedWithTopicsAsync(command.CategoryId, cancellationToken)
            ?? throw new UseCaseException(IslamErrors.CategoryNotFound);

        if (category.Topics.All(topic => topic.Id != command.TopicId))
        {
            throw new UseCaseException(IslamErrors.TopicNotFound);
        }

        category.RemoveTopic(command.TopicId);

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
