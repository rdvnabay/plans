using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal static class ExamTypeParser
{
    public static ExamType Parse(string? value)
    {
        if (Enum.TryParse<ExamType>(value, ignoreCase: true, out var examType)
            && Enum.IsDefined(examType))
        {
            return examType;
        }

        throw new UseCaseValidationException(new Dictionary<string, string[]>
        {
            ["type"] = ["Gönderilen değer geçersiz."]
        });
    }
}
