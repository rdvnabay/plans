using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

public sealed class ExamTopic : Entity<string>
{
    private ExamTopic()
    {
    }

    private ExamTopic(string id) : base(id)
    {
    }

    public string Name { get; private set; } = string.Empty;

    [System.Text.Json.Serialization.JsonIgnore]
    public string? OwnerUserId { get; private set; }

    public bool IsPersonal => OwnerUserId is not null;

    public int Order { get; private set; }

    public static ExamTopic Create(string id, string name, int order, string? ownerUserId = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(id);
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
