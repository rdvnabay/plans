using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Interfaces;

public interface IIslamRepository
{
    Task<IEnumerable<IslamCategory>> GetCurriculumAsync(CancellationToken cancellationToken = default);
    Task AddTopicAsync(string categoryId, IslamTopic topic, CancellationToken cancellationToken = default);
    Task UpdateTopicAsync(string categoryId, IslamTopic topic, CancellationToken cancellationToken = default);
    Task DeleteTopicAsync(string categoryId, string topicId, CancellationToken cancellationToken = default);

    Task<IEnumerable<IslamStudyNote>> GetNotesAsync(string userId, CancellationToken cancellationToken = default);
    Task<IEnumerable<IslamStudyNote>> GetNotesByTopicAsync(string userId, string topicId, CancellationToken cancellationToken = default);
    Task AddNoteAsync(IslamStudyNote note, CancellationToken cancellationToken = default);
    Task DeleteNoteAsync(string userId, Guid noteId, CancellationToken cancellationToken = default);
}
