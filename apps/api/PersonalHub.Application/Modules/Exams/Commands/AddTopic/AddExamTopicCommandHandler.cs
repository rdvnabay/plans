using PersonalHub.Application.Modules.Exams;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Exams.Commands.AddTopic;

public sealed class AddExamTopicCommandHandler(IExamRepository repository)
{
    public async Task<ExamTopic> HandleAsync(AddExamTopicCommand command, CancellationToken cancellationToken = default)
    {
        return await repository.AddPersonalTopicAsync(command.SubjectId, command.UserId, command.Name, command.Order, cancellationToken);
    }
}
