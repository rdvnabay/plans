using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.AddTopic;

public sealed class AddExamTopicCommandHandler
{
    private readonly IExamCurriculumRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IValidator<AddExamTopicCommand> _validator;

    internal AddExamTopicCommandHandler(
        IExamCurriculumRepository repository,
        IUnitOfWork unitOfWork,
        IValidator<AddExamTopicCommand> validator)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _validator = validator;
    }

    public async Task<(PersonalHub.Modules.Exams.Contracts.ExamType ExamType, ExamTopicResponse Topic)> HandleAsync(
        AddExamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var subject = await _repository.GetTrackedAsync(
            command.SubjectId,
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        var topicId = $"usr_{Guid.CreateVersion7():N}"[..16];
        var topic = subject.AddTopic(topicId, command.Name, command.Order, command.UserId);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return (ExamMappings.ToContract(subject.ExamType), ExamMappings.ToDto(topic));
    }
}
