using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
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
        var category = await repository.GetTrackedWithTopicsAsync(command.CategoryId, cancellationToken)
            ?? throw new UseCaseException(IslamErrors.CategoryNotFound);

        var topicId = $"{category.Id}_{Guid.CreateVersion7():N}"[..(category.Id.Length + 9)];
        var topic = category.AddTopic(
            topicId,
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
