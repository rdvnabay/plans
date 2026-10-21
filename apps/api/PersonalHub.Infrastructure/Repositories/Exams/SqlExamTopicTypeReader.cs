using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Domain.Exams;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Exams;

public sealed class SqlExamTopicTypeReader(PersonalHubDbContext context) : IExamTopicTypeReader
{
    public async Task<IReadOnlyDictionary<string, ExamType>> GetExamTypesAsync(
        IReadOnlyCollection<string> topicIds, string userId, CancellationToken cancellationToken = default)
    {
        if (topicIds.Count == 0)
            return new Dictionary<string, ExamType>(StringComparer.Ordinal);

        // Query syntax keeps the subject-topic pair a plain inner join instead of a correlated APPLY.
        var examTypes =
            from subject in context.ExamSubjects.AsNoTracking()
            from topic in subject.Topics
            where topicIds.Contains(topic.Id) && (topic.OwnerUserId == null || topic.OwnerUserId == userId)
            select new { topic.Id, subject.ExamType };
        return await examTypes.ToDictionaryAsync(item => item.Id, item => item.ExamType, StringComparer.Ordinal, cancellationToken);
    }
}
