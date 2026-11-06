using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Domain.Abstractions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Commands.AddSubject;
using PersonalHub.Modules.Exams.Application.Commands.AddTopic;
using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;
using PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;
using PersonalHub.Modules.Exams.Application.Commands.DeleteTopic;
using PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;
using PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;
using PersonalHub.Modules.Exams.Application.Queries.GetAnalytics;
using PersonalHub.Modules.Exams.Application.Queries.GetCurriculum;
using PersonalHub.Modules.Exams.Application.Queries.GetMockExams;
using PersonalHub.Modules.Exams.Application.Queries.GetSummary;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Validation;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddExamsModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<AddExamSubjectCommand>, AddExamSubjectCommandValidator>();
        services.AddScoped<IValidator<UpdateExamSubjectCommand>, UpdateExamSubjectCommandValidator>();
        services.AddScoped<IValidator<AddExamTopicCommand>, AddExamTopicCommandValidator>();
        services.AddScoped<IValidator<UpdateExamTopicCommand>, UpdateExamTopicCommandValidator>();
        services.AddScoped<IValidator<CreateMockExamInput>, CreateMockExamInputValidator>();

        services.AddScoped<GetExamCurriculumQueryHandler>();
        services.AddScoped<GetMockExamsQueryHandler>();
        services.AddScoped<GetExamSummaryQueryHandler>();
        services.AddScoped<GetExamAnalyticsQueryHandler>();

        services.AddScoped(provider => new CreateMockExamCommandHandler(
            provider.GetRequiredService<IExamRepository>(),
            provider.GetRequiredService<IMockExamRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<CreateMockExamInput>>()));

        services.AddScoped(provider => new AddExamSubjectCommandHandler(
            provider.GetRequiredService<IExamCurriculumRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<IValidator<AddExamSubjectCommand>>()));
        services.AddScoped(provider => new UpdateExamSubjectCommandHandler(
            provider.GetRequiredService<IExamCurriculumRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<IValidator<UpdateExamSubjectCommand>>()));
        services.AddScoped(provider => new DeleteExamSubjectCommandHandler(
            provider.GetRequiredService<IExamCurriculumRepository>(),
            provider.GetRequiredService<IUnitOfWork>()));
        services.AddScoped(provider => new AddExamTopicCommandHandler(
            provider.GetRequiredService<IExamCurriculumRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<IValidator<AddExamTopicCommand>>()));
        services.AddScoped(provider => new UpdateExamTopicCommandHandler(
            provider.GetRequiredService<IExamCurriculumRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<IValidator<UpdateExamTopicCommand>>()));
        services.AddScoped(provider => new DeleteExamTopicCommandHandler(
            provider.GetRequiredService<IExamCurriculumRepository>(),
            provider.GetRequiredService<IUnitOfWork>()));

        services.AddScoped<IExamStudyInsightsApi, ExamStudyInsightsApi>();
        return services;
    }
}

internal sealed class ExamStudyInsightsApi(IExamRepository repository) : IExamStudyInsightsApi
{
    public async Task<IReadOnlyDictionary<string, string>> GetExamTypeKeysAsync(IReadOnlyCollection<string> topicIds, string userId, CancellationToken cancellationToken = default)
    {
        var types = await repository.GetExamTypesAsync(topicIds, userId, cancellationToken);
        return types.ToDictionary(pair => pair.Key, pair => pair.Value.ToString().ToLowerInvariant(), StringComparer.Ordinal);
    }

    public double? CalculateSessionNet(bool isExam, int? correct, int? incorrect, string? examTypeKey)
    {
        if (!isExam || (!correct.HasValue && !incorrect.HasValue)) return null;
        var examType = Enum.TryParse<PersonalHub.Modules.Exams.Domain.ExamType>(examTypeKey, true, out var parsed) ? parsed : (PersonalHub.Modules.Exams.Domain.ExamType?)null;
        return ExamNetRule.Calculate(examType, correct ?? 0, incorrect ?? 0);
    }
}
