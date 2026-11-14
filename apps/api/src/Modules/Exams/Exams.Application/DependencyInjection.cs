using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Commands.AddSubject;
using PersonalHub.Modules.Exams.Application.Commands.AddTopic;
using PersonalHub.Modules.Exams.Application.Commands.CreateGoal;
using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;
using PersonalHub.Modules.Exams.Application.Commands.DeleteGoal;
using PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;
using PersonalHub.Modules.Exams.Application.Commands.DeleteTopic;
using PersonalHub.Modules.Exams.Application.Commands.UpdateGoal;
using PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;
using PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Internal;
using PersonalHub.Modules.Exams.Application.Queries.GetAnalytics;
using PersonalHub.Modules.Exams.Application.Queries.GetCurriculum;
using PersonalHub.Modules.Exams.Application.Queries.GetGoals;
using PersonalHub.Modules.Exams.Application.Queries.GetMockExams;
using PersonalHub.Modules.Exams.Application.Queries.GetSummary;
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
        services.AddScoped<IValidator<CreateMockExamCommand>, CreateMockExamCommandValidator>();
        services.AddScoped<IValidator<CreateExamGoalCommand>, CreateExamGoalCommandValidator>();
        services.AddScoped<IValidator<UpdateExamGoalCommand>, UpdateExamGoalCommandValidator>();
        services.AddScoped<IValidator<DeleteExamGoalCommand>, DeleteExamGoalCommandValidator>();

        services.AddScoped<ExamGoalScopeResolver>();
        services.AddScoped<ExamGoalProgressLoader>();

        services.AddQueryHandler<GetExamCurriculumQuery, IReadOnlyList<ExamSubjectDto>, GetExamCurriculumQueryHandler>();
        services.AddQueryHandler<GetMockExamsQuery, IReadOnlyList<MockExamDto>, GetMockExamsQueryHandler>();
        services.AddQueryHandler<GetExamGoalsQuery, IReadOnlyList<ExamGoalDto>, GetExamGoalsQueryHandler>();
        services.AddQueryHandler<GetExamSummaryQuery, ExamSummaryResponse, GetExamSummaryQueryHandler>();
        services.AddQueryHandler<GetExamAnalyticsQuery, ExamAnalyticsResponse, GetExamAnalyticsQueryHandler>();

        services.AddCommandHandler<AddExamSubjectCommand, ExamSubjectDto, AddExamSubjectCommandHandler>();
        services.AddCommandHandler<UpdateExamSubjectCommand, ExamSubjectDto, UpdateExamSubjectCommandHandler>();
        services.AddCommandHandler<DeleteExamSubjectCommand, DeleteExamSubjectCommandHandler>();
        services.AddCommandHandler<AddExamTopicCommand, AddExamTopicResult, AddExamTopicCommandHandler>();
        services.AddCommandHandler<UpdateExamTopicCommand, ExamTopicResponse, UpdateExamTopicCommandHandler>();
        services.AddCommandHandler<DeleteExamTopicCommand, DeleteExamTopicCommandHandler>();
        services.AddCommandHandler<CreateMockExamCommand, MockExamDto, CreateMockExamCommandHandler>();
        services.AddCommandHandler<CreateExamGoalCommand, ExamGoalDto, CreateExamGoalCommandHandler>();
        services.AddCommandHandler<UpdateExamGoalCommand, ExamGoalDto, UpdateExamGoalCommandHandler>();
        services.AddCommandHandler<DeleteExamGoalCommand, DeleteExamGoalCommandHandler>();

        services.AddScoped<IExamStudyInsightsApi, ExamStudyInsightsApi>();
        return services;
    }
}

internal sealed class ExamStudyInsightsApi(IExamRepository repository) : IExamStudyInsightsApi
{
    public async Task<IReadOnlyDictionary<string, string>> GetExamTypeKeysAsync(
        IReadOnlyCollection<string> topicIds,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var parsedTopicIds = topicIds
            .Select(id => Guid.TryParse(id, out var guid) ? new ExamTopicId(guid) : (ExamTopicId?)null)
            .Where(id => id.HasValue)
            .Select(id => id!.Value)
            .ToList();

        var types = await repository.GetExamTypesAsync(parsedTopicIds, userId, cancellationToken);
        return types.ToDictionary(pair => pair.Key.ToString(), pair => pair.Value.ToString().ToLowerInvariant(), StringComparer.Ordinal);
    }

    public double? CalculateSessionNet(bool isExam, int? correct, int? incorrect, string? examTypeKey)
    {
        if (!isExam || (!correct.HasValue && !incorrect.HasValue)) return null;
        var examType = Enum.TryParse<PersonalHub.Modules.Exams.Domain.ExamType>(examTypeKey, true, out var parsed) ? parsed : (PersonalHub.Modules.Exams.Domain.ExamType?)null;
        return ExamNetRule.Calculate(examType, correct ?? 0, incorrect ?? 0);
    }
}
