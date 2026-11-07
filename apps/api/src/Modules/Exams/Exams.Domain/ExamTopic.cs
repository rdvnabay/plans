using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public sealed class ExamTopic : Entity<ExamTopicId>
{
    private ExamTopic()
    {
    }

    private ExamTopic(ExamTopicId id) : base(id)
    {
    }

    public string Name { get; private set; } = string.Empty;
    public int Order { get; private set; }

    [System.Text.Json.Serialization.JsonIgnore]
    public string? OwnerUserId { get; private set; }

    public bool IsPersonal => OwnerUserId is not null;

    public static ExamTopic Create(ExamTopicId id, string name, int order, string? ownerUserId = null)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("Topic identity is required.", nameof(id));
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        if (order < 1)
            throw new ArgumentOutOfRangeException(nameof(order));

        return new ExamTopic(id)
        {
            Name = name.Trim(),
            Order = order,
            OwnerUserId = ownerUserId
        };
    }

    internal void Revise(string name, int order)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        if (order < 1)
            throw new ArgumentOutOfRangeException(nameof(order));

        Name = name.Trim();
        Order = order;
    }
}
