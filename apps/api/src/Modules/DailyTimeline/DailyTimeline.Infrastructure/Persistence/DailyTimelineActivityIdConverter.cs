using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

internal sealed class DailyTimelineActivityIdConverter() : ValueConverter<DailyTimelineActivityId, Guid>(
    id => id.Value,
    value => new DailyTimelineActivityId(value));
