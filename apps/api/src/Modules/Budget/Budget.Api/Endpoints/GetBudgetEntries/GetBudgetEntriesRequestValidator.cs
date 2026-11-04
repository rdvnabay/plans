using FluentValidation;

namespace PersonalHub.Modules.Budget.Api.Endpoints.GetBudgetEntries;

public sealed class GetBudgetEntriesRequestValidator : AbstractValidator<GetBudgetEntriesRequest>
{
    // A year plus a few days, so a full calendar year with month boundaries still fits.
    private const int MaxRangeDays = 370;

    public GetBudgetEntriesRequestValidator()
    {
        RuleFor(request => request.To)
            .Must((request, to) => to >= request.From && to.DayNumber - request.From.DayNumber <= MaxRangeDays)
            .WithMessage("Tarih aralığı geçerli değil. Bitiş başlangıçtan önce olamaz ve aralık 12 ayı geçemez.");
    }
}
