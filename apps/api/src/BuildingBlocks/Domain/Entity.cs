namespace PersonalHub.BuildingBlocks.Domain;

public abstract class Entity<TId> where TId : notnull
{
    protected Entity() => Id = default!;

    protected Entity(TId id) => Id = id;

    public TId Id { get; protected init; }

    public override bool Equals(object? obj) =>
        obj is Entity<TId> other &&
        GetType() == other.GetType() &&
        EqualityComparer<TId>.Default.Equals(Id, other.Id);

    public override int GetHashCode() => HashCode.Combine(GetType(), EqualityComparer<TId>.Default.GetHashCode(Id));
}
