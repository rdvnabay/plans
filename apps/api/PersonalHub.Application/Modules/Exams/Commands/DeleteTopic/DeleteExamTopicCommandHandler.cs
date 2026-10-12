using PersonalHub.Application.Modules.Exams;

namespace PersonalHub.Application.Modules.Exams.Commands.DeleteTopic;

public sealed class DeleteExamTopicCommandHandler(IExamRepository repository)
{
    public async Task HandleAsync(DeleteExamTopicCommand command, CancellationToken cancellationToken = default)
    {
        var subject = await repository.GetSubjectByIdAsync(command.SubjectId, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {command.SubjectId}");
        subject.RemoveTopic(command.TopicId);
        await repository.UpdateSubjectAsync(subject, cancellationToken);
    }
}
