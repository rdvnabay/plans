using FluentValidation;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Queries.GetEntries;

public sealed class GetBudgetEntriesQueryValidator : AbstractValidator<GetBudgetEntriesQuery>
{
    private const int MaxRangeDays = 370;

    public GetBudgetEntriesQueryValidator()
    {
        RuleFor(query => query.Scope).Must(scope => Enum.IsDefined(typeof(BudgetScope), scope));

        RuleFor(query => query.To)
            .Must(
                (query, to) =>
                    to >= query.From && to.DayNumber - query.From.DayNumber <= MaxRangeDays
            )
            .WithMessage(
                "Tarih aralığı geçerli değil. Bitiş başlangıçtan önce olamaz ve aralık 12 ayı geçemez."
            );
    }
}
