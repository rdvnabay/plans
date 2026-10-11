using PersonalHub.Application.DTOs;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Interfaces;

public interface IIslamService
{
    Task<IslamSummaryDto> GetSummaryAsync(string userId, CancellationToken cancellationToken = default);
    Task<IslamTopic> AddTopicAsync(string categoryId, string title, string description, int order, CancellationToken cancellationToken = default);
    Task<IslamTopic> UpdateTopicAsync(string categoryId, string topicId, string title, string description, int order, CancellationToken cancellationToken = default);
    Task DeleteTopicAsync(string categoryId, string topicId, CancellationToken cancellationToken = default);
    Task RecordSessionAsync(string userId, CreateIslamSessionRequest request, CancellationToken cancellationToken = default);
    Task<IslamNoteDto> AddNoteAsync(string userId, CreateIslamNoteRequest request, CancellationToken cancellationToken = default);
    Task DeleteNoteAsync(string userId, Guid noteId, CancellationToken cancellationToken = default);
    Task<IEnumerable<IslamNoteDto>> GetNotesByTopicAsync(string userId, string topicId, CancellationToken cancellationToken = default);
}
