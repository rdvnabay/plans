using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;

internal sealed class UpdateIslamTopicCommandHandler(
    IIslamCategoryRepository repository,
    IIslamUnitOfWork unitOfWork) : ICommandHandler<UpdateIslamTopicCommand, IslamTopicDto>
{
    public async Task<IslamTopicDto> HandleAsync(
        UpdateIslamTopicCommand command,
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

        var topic = category.UpdateTopic(
            topicId,
            command.Title,
            command.Description ?? string.Empty,
            command.Order);

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new IslamTopicDto(
            topic.Id.Value,
            topic.CategoryId.Value,
            topic.Title,
            topic.Description,
            topic.Order);
    }
}
