using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.AddTopic;

internal sealed class AddExamTopicCommandHandler(
    IExamCurriculumRepository repository,
    IExamsUnitOfWork unitOfWork) : ICommandHandler<AddExamTopicCommand, AddExamTopicResult>
{
    public async Task<AddExamTopicResult> HandleAsync(
        AddExamTopicCommand command,
        CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetTrackedAsync(
            new ExamSubjectId(command.SubjectId),
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);

        var topicId = ExamTopicId.New();
        var topic = subject.AddTopic(topicId, command.Name, command.Order, command.UserId);

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new AddExamTopicResult(ExamMappings.ToContract(subject.ExamType), ExamMappings.ToDto(topic));
    }
}
