using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Health;

internal sealed class WeightMeasurement : AggregateRoot<WeightMeasurementId>
{
    private WeightMeasurement()
    {
    }

    public string UserId { get; private set; } = string.Empty;

    public DateTime MeasuredAt { get; private set; }

    public decimal WeightKg { get; private set; }

    public string? Note { get; private set; }

    public static WeightMeasurement Record(
        WeightMeasurementId id,
        string userId,
        DateTime measuredAt,
        decimal weightKg,
        string? note)
    {
        if (id.Value == Guid.Empty)
        {
            throw new ArgumentException(
                "A weight measurement must have an identity.",
                nameof(id));
        }

        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException(
                "Kullanıcı zorunludur.",
                nameof(userId));
        }

        if (weightKg is < 20 or > 500)
        {
            throw new ArgumentOutOfRangeException(nameof(weightKg));
        }

        return new WeightMeasurement
        {
            Id = id,
            UserId = userId,
            MeasuredAt = measuredAt,
            WeightKg = weightKg,
            Note = string.IsNullOrWhiteSpace(note) ? null : note.Trim()
        };
    }
}
