using PersonalHub.Application.DTOs;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Interfaces;

public interface ITechService
{
    Task<TechRoadmapSummaryDto> GetSummaryAsync(string userId, CancellationToken cancellationToken = default);
    Task<TechTopic> AddTopicAsync(string userId, string phaseId, string title, string tag, int order, CancellationToken cancellationToken = default);
    Task<TechTopic> UpdateTopicAsync(string userId, string phaseId, string topicId, string title, string tag, int order, CancellationToken cancellationToken = default);
    Task DeleteTopicAsync(string userId, string phaseId, string topicId, CancellationToken cancellationToken = default);
    Task UpdateTopicStatusAsync(string userId, UpdateTopicStatusRequest request, CancellationToken cancellationToken = default);
    Task AddResourceAsync(string userId, CreateTechResourceRequest request, CancellationToken cancellationToken = default);
    Task ToggleResourceAsync(string userId, Guid resourceId, CancellationToken cancellationToken = default);
    Task<TechPortfolioProjectDto> AddProjectAsync(string userId, CreatePortfolioProjectRequest request, CancellationToken cancellationToken = default);
    Task DeleteProjectAsync(string userId, Guid projectId, CancellationToken cancellationToken = default);
    Task RecordSessionAsync(string userId, RecordTechSessionRequest request, CancellationToken cancellationToken = default);
}
