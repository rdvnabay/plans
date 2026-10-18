using PersonalHub.Domain.Enums;
using PersonalHub.Domain.Exceptions;

namespace PersonalHub.Domain.Entities;

public class ExamTopic
{
    private ExamTopic() { }

    public string Id { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    public int Order { get; private set; }
    [System.Text.Json.Serialization.JsonIgnore]
    public string? OwnerUserId { get; private set; }
    public bool IsPersonal => OwnerUserId is not null;

    public static ExamTopic Create(string id, string name, int order, string? ownerUserId = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(id);
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        if (order < 1) throw new ArgumentOutOfRangeException(nameof(order));
        return new ExamTopic { Id = id, Name = name.Trim(), Order = order, OwnerUserId = ownerUserId };
    }

    internal void Revise(string name, int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        if (order < 1) throw new ArgumentOutOfRangeException(nameof(order));
        Name = name.Trim();
        Order = order;
    }
}

public class ExamSubject
{
    private readonly List<ExamTopic> _topics = new();
    private ExamSubject() { }

    public string Id { get; private set; } = string.Empty;
    public ExamType ExamType { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Icon { get; private set; } = string.Empty;
    public IReadOnlyCollection<ExamTopic> Topics => _topics;

    public static ExamSubject Create(string id, ExamType examType, string name, string icon)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(id);
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        return new ExamSubject
        {
            Id = id,
            ExamType = examType,
            Name = name.Trim(),
            Icon = string.IsNullOrWhiteSpace(icon) ? "book" : icon.Trim()
        };
    }

    public void Revise(string name, string? icon)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        Name = name.Trim();
        if (!string.IsNullOrWhiteSpace(icon)) Icon = icon.Trim();
    }

    public ExamTopic AddTopic(string id, string name, int order, string? ownerUserId = null)
    {
        if (_topics.Any(topic => topic.Id == id))
            throw new DuplicateEntityException($"Topic already exists: {id}");
        var topic = ExamTopic.Create(id, name, order, ownerUserId);
        _topics.Add(topic);
        return topic;
    }

    public ExamTopic ReviseTopic(string topicId, string name, int order)
    {
        var topic = _topics.FirstOrDefault(item => item.Id == topicId)
            ?? throw new KeyNotFoundException($"Topic not found in subject: {topicId}");
        topic.Revise(name, order);
        return topic;
    }

    public void RemoveTopic(string topicId)
    {
        var topic = _topics.FirstOrDefault(item => item.Id == topicId)
            ?? throw new KeyNotFoundException($"Topic not found in subject: {topicId}");
        _topics.Remove(topic);
    }

    public void ApplyCatalogDetails(ExamType examType, string name, string icon)
    {
        ExamType = examType;
        Revise(name, icon);
    }

    public void ApplyCatalogTopic(string id, string name, int order)
    {
        var existing = _topics.FirstOrDefault(topic => topic.Id == id);
        if (existing is null) AddSeedTopic(ExamTopic.Create(id, name, order));
        else existing.Revise(name, order);
    }

    public void AddSeedTopic(ExamTopic topic) => _topics.Add(topic);
}
