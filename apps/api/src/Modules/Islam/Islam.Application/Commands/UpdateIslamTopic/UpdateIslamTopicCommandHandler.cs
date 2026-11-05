using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;

public sealed class UpdateIslamTopicCommandHandler(IIslamCategoryRepository repository, IUnitOfWork unitOfWork, IValidator<UpdateIslamTopicCommand> validator)
{
    public async Task<IslamTopic> HandleAsync(
        UpdateIslamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        await validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var category = await repository.GetTrackedWithTopicsAsync(command.CategoryId, cancellationToken)
            ?? throw new UseCaseException(IslamErrors.CategoryNotFound);

        if (category.Topics.All(topic => topic.Id != command.TopicId))
        {
            throw new UseCaseException(IslamErrors.TopicNotFound);
        }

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
