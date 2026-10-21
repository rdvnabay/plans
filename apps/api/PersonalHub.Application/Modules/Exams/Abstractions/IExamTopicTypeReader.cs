using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Abstractions;

/// <summary>Exam type of study session topics, needed to apply <see cref="ExamNetRule"/> outside the exam module.</summary>
public interface IExamTopicTypeReader
{
    /// <summary>Exam types of the given shared or user-owned topics keyed by topic id; unknown ids are left out.</summary>
    Task<IReadOnlyDictionary<string, ExamType>> GetExamTypesAsync(IReadOnlyCollection<string> topicIds, string userId, CancellationToken cancellationToken = default);
}
