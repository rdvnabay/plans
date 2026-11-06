using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;
using PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;
using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamNote;
using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamTopic;
using PersonalHub.Modules.Islam.Application.Commands.DeleteQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;
using PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;
using PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;
using PersonalHub.Modules.Islam.Application.Queries.GetIslamSummary;
using PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingStart;
using PersonalHub.Modules.Islam.Application.Queries.GetTopicNotes;

namespace PersonalHub.Modules.Islam.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddIslamModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<AddIslamNoteCommand>, AddIslamNoteCommandValidator>();
        services.AddScoped<IValidator<AddIslamTopicCommand>, AddIslamTopicCommandValidator>();
        services.AddScoped<IValidator<UpdateIslamTopicCommand>, UpdateIslamTopicCommandValidator>();
        services.AddScoped<IValidator<RecordIslamSessionCommand>, RecordIslamSessionCommandValidator>();
        services.AddScoped<IValidator<RecordQuranReadingProgressCommand>, RecordQuranReadingProgressCommandValidator>();
        services.AddScoped<IValidator<UpsertPrayerTrackingCommand>, UpsertPrayerTrackingCommandValidator>();
        services.AddScoped<IValidator<GetQuranReadingQuery>, GetQuranReadingQueryValidator>();
        services.AddScoped<IValidator<GetPrayerTrackingQuery>, GetPrayerTrackingQueryValidator>();
        services.AddScoped<GetIslamSummaryQueryHandler>();
        services.AddScoped<GetTopicNotesQueryHandler>();
        services.AddScoped<AddIslamNoteCommandHandler>();
        services.AddScoped<DeleteIslamNoteCommandHandler>();
        services.AddScoped<RecordIslamSessionCommandHandler>();
        services.AddScoped<AddIslamTopicCommandHandler>();
        services.AddScoped<UpdateIslamTopicCommandHandler>();
        services.AddScoped<DeleteIslamTopicCommandHandler>();
        services.AddScoped<GetPrayerTrackingQueryHandler>();
        services.AddScoped<UpsertPrayerTrackingCommandHandler>();
        services.AddScoped<GetQuranReadingQueryHandler>();
        services.AddScoped<GetQuranReadingProgressQueryHandler>();
        services.AddScoped<GetQuranReadingStartQueryHandler>();
        services.AddScoped<RecordQuranReadingProgressCommandHandler>();
        services.AddScoped<DeleteQuranReadingProgressCommandHandler>();
        return services;
    }
}
