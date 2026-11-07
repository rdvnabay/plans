using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

internal sealed class DailyTimelineDayIdConverter() : ValueConverter<DailyTimelineDayId, Guid>(
    id => id.Value,
    value => new DailyTimelineDayId(value));
