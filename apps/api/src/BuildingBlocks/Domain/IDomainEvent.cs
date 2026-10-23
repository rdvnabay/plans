namespace PersonalHub.BuildingBlocks.Domain;

public interface IDomainEvent
{
    DateTimeOffset OccurredAtUtc { get; }
}
