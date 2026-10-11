using System.Collections.Concurrent;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemoryExamRepository : IExamRepository
{
    private readonly ConcurrentDictionary<string, ExamSubject> _subjects = new();

    public InMemoryExamRepository()
    {
        SeedCurriculum();
    }

    public Task<IEnumerable<ExamSubject>> GetCurriculumAsync(ExamType examType, CancellationToken cancellationToken = default)
    {
        var result = _subjects.Values.Where(s => s.ExamType == examType).OrderBy(s => s.Name).AsEnumerable();
        return Task.FromResult(result);
    }

    public Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, CancellationToken cancellationToken = default)
    {
        _subjects.TryGetValue(subjectId, out var subject);
        return Task.FromResult(subject);
    }

    public Task AddSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default)
    {
        _subjects[subject.Id] = subject;
        return Task.CompletedTask;
    }

    public Task UpdateSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default)
    {
        _subjects[subject.Id] = subject;
        return Task.CompletedTask;
    }

    public Task DeleteSubjectAsync(string subjectId, CancellationToken cancellationToken = default)
    {
        _subjects.TryRemove(subjectId, out _);
        return Task.CompletedTask;
    }

    public Task AddTopicAsync(string subjectId, ExamTopic topic, CancellationToken cancellationToken = default)
    {
        if (_subjects.TryGetValue(subjectId, out var subject))
        {
            subject.Topics.Add(topic);
        }
        return Task.CompletedTask;
    }

    public Task UpdateTopicAsync(string subjectId, ExamTopic topic, CancellationToken cancellationToken = default)
    {
        if (_subjects.TryGetValue(subjectId, out var subject))
        {
            var idx = subject.Topics.FindIndex(t => t.Id == topic.Id);
            if (idx >= 0)
            {
                subject.Topics[idx] = topic;
            }
        }
        return Task.CompletedTask;
    }

    public Task DeleteTopicAsync(string subjectId, string topicId, CancellationToken cancellationToken = default)
    {
        if (_subjects.TryGetValue(subjectId, out var subject))
        {
            subject.Topics.RemoveAll(t => t.Id == topicId);
        }
        return Task.CompletedTask;
    }

    private void SeedCurriculum()
    {
        foreach (var subject in ExamCurriculumCatalog.Create())
        {
            _subjects[subject.Id] = subject;
        }
    }
}
