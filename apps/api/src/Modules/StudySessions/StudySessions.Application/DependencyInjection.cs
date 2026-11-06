using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.StudySessions.Application.Contracts;
using PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.DeleteStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;
using PersonalHub.Modules.StudySessions.Application.Queries.GetStudySessions;

namespace PersonalHub.Modules.StudySessions.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddStudySessionsModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<CreateStudySessionCommand>, CreateStudySessionCommandValidator>();
        services.AddScoped<IValidator<AdjustStudySessionCommand>, AdjustStudySessionCommandValidator>();
        services.AddScoped<IValidator<UpdateExamStudySessionCommand>, UpdateExamStudySessionCommandValidator>();

        services.AddCommandHandler<CreateStudySessionCommand, StudySessionResponse, CreateStudySessionCommandHandler>();
        services.AddCommandHandler<AdjustStudySessionCommand, AdjustStudySessionCommandHandler>();
        services.AddCommandHandler<UpdateExamStudySessionCommand, UpdateExamStudySessionCommandHandler>();
        services.AddCommandHandler<DeleteStudySessionCommand, DeleteStudySessionCommandHandler>();
        services.AddQueryHandler<GetStudySessionsQuery, IEnumerable<StudySessionResponse>, GetStudySessionsQueryHandler>();

        return services;
    }
}
