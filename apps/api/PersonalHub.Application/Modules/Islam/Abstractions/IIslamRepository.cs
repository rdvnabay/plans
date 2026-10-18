using PersonalHub.Domain.Islam;

namespace PersonalHub.Application.Modules.Islam.Abstractions;

public interface IIslamRepository
{
    Task<IReadOnlyList<IslamCategory>> GetCurriculumAsync(CancellationToken cancellationToken = default);
    Task<IslamCategory?> GetCategoryWithTopicsAsync(string categoryId, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);

    Task<IReadOnlyList<IslamStudyNote>> GetNotesAsync(string userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<IslamStudyNote>> GetNotesByTopicAsync(string userId, string topicId, CancellationToken cancellationToken = default);
    Task AddNoteAsync(IslamStudyNote note, CancellationToken cancellationToken = default);
    Task DeleteNoteAsync(string userId, Guid noteId, CancellationToken cancellationToken = default);
}
