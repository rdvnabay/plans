using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Commands.AddTopic;

public sealed class AddExamTopicCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<(PersonalHub.Modules.Exams.Contracts.ExamType ExamType, ExamTopicResponse Topic)> HandleAsync(AddExamTopicCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);
        var topic = subject.AddTopic($"usr_{Guid.NewGuid():N}"[..16], command.Name, command.Order, command.UserId);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return (ExamMappings.ToContract(subject.ExamType), ExamMappings.ToDto(topic));
    }
}
