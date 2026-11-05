using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;

public sealed class UpdateExamTopicCommandHandler(IExamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<ExamTopicResponse> HandleAsync(UpdateExamTopicCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.SubjectNotFound);
        var existingTopic = subject.Topics.FirstOrDefault(item => item.Id == command.TopicId)
            ?? throw new UseCaseException(ExamsErrors.TopicNotFound);
        if (existingTopic.OwnerUserId != command.UserId && !command.CanManageSharedTopics)
            throw new UseCaseException(CommonErrors.Forbidden);
        var topic = subject.ReviseTopic(command.TopicId, command.Name, command.Order);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return ExamMappings.ToDto(topic);
    }
}
