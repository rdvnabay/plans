using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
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
        var category = await repository.GetTrackedWithTopicsAsync(command.CategoryId, cancellationToken)
            ?? throw new UseCaseException(IslamErrors.CategoryNotFound);

        if (category.Topics.All(topic => topic.Id != command.TopicId))
        {
            throw new UseCaseException(IslamErrors.TopicNotFound);
        }

        var topic = category.UpdateTopic(
            command.TopicId,
            command.Title,
            command.Description ?? string.Empty,
            command.Order);

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new IslamTopicDto(
            topic.Id,
            topic.CategoryId,
            topic.Title,
            topic.Description,
            topic.Order);
    }
}
