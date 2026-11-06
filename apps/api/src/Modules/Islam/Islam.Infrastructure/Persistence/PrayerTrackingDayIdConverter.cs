using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence;

internal sealed class PrayerTrackingDayIdConverter() : ValueConverter<PrayerTrackingDayId, Guid>(
    id => id.Value,
    value => new PrayerTrackingDayId(value));
