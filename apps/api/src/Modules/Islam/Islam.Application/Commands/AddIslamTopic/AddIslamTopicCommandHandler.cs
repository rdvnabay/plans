using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;

internal sealed class AddIslamTopicCommandHandler(
    IIslamCategoryRepository repository,
    IIslamUnitOfWork unitOfWork) : ICommandHandler<AddIslamTopicCommand, IslamTopicDto>
{
    public async Task<IslamTopicDto> HandleAsync(
        AddIslamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var category = await repository.GetTrackedWithTopicsAsync(new IslamCategoryId(command.CategoryId), cancellationToken)
            ?? throw new UseCaseException(IslamErrors.CategoryNotFound);

        var topicId = IslamTopicId.New();
        var topic = category.AddTopic(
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
