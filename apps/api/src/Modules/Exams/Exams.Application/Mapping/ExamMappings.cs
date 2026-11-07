using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application.Mapping;

internal static class ExamMappings
{
    public static PersonalHub.Modules.Exams.Domain.ExamType ToDomain(PersonalHub.Modules.Exams.Contracts.ExamType type) => (PersonalHub.Modules.Exams.Domain.ExamType)(int)type;
    public static PersonalHub.Modules.Exams.Contracts.ExamType ToContract(PersonalHub.Modules.Exams.Domain.ExamType type) => (PersonalHub.Modules.Exams.Contracts.ExamType)(int)type;
    public static PersonalHub.Modules.Exams.Domain.MockExamScope ToDomain(PersonalHub.Modules.Exams.Contracts.MockExamScope scope) => (PersonalHub.Modules.Exams.Domain.MockExamScope)(int)scope;
    public static PersonalHub.Modules.Exams.Contracts.MockExamScope ToContract(PersonalHub.Modules.Exams.Domain.MockExamScope scope) => (PersonalHub.Modules.Exams.Contracts.MockExamScope)(int)scope;

    public static ExamSubjectDto ToDto(ExamSubject subject) => new(
        subject.Id.Value,
        ToContract(subject.ExamType),
        subject.Name,
        subject.Icon,
        subject.Topics.Select(ToDto).ToList());

    public static ExamTopicResponse ToDto(ExamTopic topic) => new(topic.Id.Value, topic.Name, topic.Order, topic.IsPersonal);
}
