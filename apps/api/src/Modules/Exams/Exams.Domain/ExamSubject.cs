using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public sealed class ExamSubject : AggregateRoot<string>
{
    private readonly List<ExamTopic> _topics = [];

    private ExamSubject()
    {
    }

    private ExamSubject(string id) : base(id)
    {
    }

    public ExamType ExamType { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Icon { get; private set; } = string.Empty;
    public IReadOnlyCollection<ExamTopic> Topics => _topics.AsReadOnly();

    public static ExamSubject Create(string id, ExamType examType, string name, string icon)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(id);
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        return new ExamSubject(id)
        {
            ExamType = examType,
            Name = name.Trim(),
            Icon = string.IsNullOrWhiteSpace(icon) ? "book" : icon.Trim()
        };
    }

    public void Revise(string name, string? icon)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        Name = name.Trim();

        if (!string.IsNullOrWhiteSpace(icon))
            Icon = icon.Trim();
    }

    public ExamTopic AddTopic(string id, string name, int order, string? ownerUserId = null)
    {
        if (_topics.Any(topic => topic.Id == id))
            throw new DuplicateExamTopicException($"Topic already exists: {id}");

        var topic = ExamTopic.Create(id, name, order, ownerUserId);
        _topics.Add(topic);

        return topic;
    }

    public ExamTopic ReviseTopic(string topicId, string name, int order)
    {
        var topic = FindTopic(topicId);
        topic.Revise(name, order);

        return topic;
    }

    public void RemoveTopic(string topicId)
    {
        _topics.Remove(FindTopic(topicId));
    }

    public void ApplyCatalogDetails(ExamType examType, string name, string icon)
    {
        ExamType = examType;
        Revise(name, icon);
    }

    public void ApplyCatalogTopic(string id, string name, int order)
    {
        var existing = _topics.FirstOrDefault(topic => topic.Id == id);

        if (existing is null)
            AddTopic(id, name, order);
        else
            existing.Revise(name, order);
    }

    private ExamTopic FindTopic(string topicId) =>
        _topics.FirstOrDefault(topic => topic.Id == topicId)
        ?? throw new KeyNotFoundException($"Topic not found in subject: {topicId}");
}
