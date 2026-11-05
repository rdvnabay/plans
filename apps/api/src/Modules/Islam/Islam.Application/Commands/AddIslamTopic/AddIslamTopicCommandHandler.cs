using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;

public sealed class AddIslamTopicCommandHandler(IIslamCategoryRepository repository, IUnitOfWork unitOfWork, IValidator<AddIslamTopicCommand> validator)
{
    public async Task<IslamTopic> HandleAsync(
        AddIslamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        await validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var category = await repository.GetTrackedWithTopicsAsync(command.CategoryId, cancellationToken)
            ?? throw new UseCaseException(IslamErrors.CategoryNotFound);

        var request = command.Request;
        var topicId = $"{category.Id}_{Guid.CreateVersion7():N}"[..(category.Id.Length + 9)];
        var topic = category.AddTopic(
            topicId,
            request.Title,
            request.Description ?? string.Empty,
            request.Order);

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return topic;
    }
}
