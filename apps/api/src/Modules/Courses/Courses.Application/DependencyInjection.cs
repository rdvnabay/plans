using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Courses.Application.Commands.CreateCourse;
using PersonalHub.Modules.Courses.Application.Commands.DeleteCourse;
using PersonalHub.Modules.Courses.Application.Commands.DeleteSlot;
using PersonalHub.Modules.Courses.Application.Commands.UpdateCourse;
using PersonalHub.Modules.Courses.Application.Commands.UpdateSettings;
using PersonalHub.Modules.Courses.Application.Commands.UpsertSlot;
using PersonalHub.Modules.Courses.Application.Contracts;
using PersonalHub.Modules.Courses.Application.Queries.GetOverview;

namespace PersonalHub.Modules.Courses.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddCoursesModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<UpdateCourseSettingsCommand>, UpdateCourseSettingsCommandValidator>();
        services.AddScoped<IValidator<CreateCourseCommand>, CreateCourseCommandValidator>();
        services.AddScoped<IValidator<UpdateCourseCommand>, UpdateCourseCommandValidator>();
        services.AddScoped<IValidator<UpsertCourseSlotCommand>, UpsertCourseSlotCommandValidator>();

        services.AddQueryHandler<GetCoursesOverviewQuery, CoursesOverviewDto, GetCoursesOverviewQueryHandler>();

        services.AddCommandHandler<UpdateCourseSettingsCommand, CourseSettingsDto, UpdateCourseSettingsCommandHandler>();
        services.AddCommandHandler<CreateCourseCommand, CourseDto, CreateCourseCommandHandler>();
        services.AddCommandHandler<UpdateCourseCommand, CourseDto, UpdateCourseCommandHandler>();
        services.AddCommandHandler<DeleteCourseCommand, DeleteCourseCommandHandler>();
        services.AddCommandHandler<UpsertCourseSlotCommand, CourseSlotDto, UpsertCourseSlotCommandHandler>();
        services.AddCommandHandler<DeleteCourseSlotCommand, DeleteCourseSlotCommandHandler>();

        return services;
    }
}
