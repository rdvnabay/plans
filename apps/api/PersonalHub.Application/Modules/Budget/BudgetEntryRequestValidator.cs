using FluentValidation;
using PersonalHub.Application.Modules.Budget.Contracts;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Budget;

public sealed class BudgetEntryRequestValidator : AbstractValidator<BudgetEntryRequest>
{
    public BudgetEntryRequestValidator()
    {
        RuleFor(request => request.Scope).IsInEnum();
        RuleFor(request => request.Type).IsInEnum();
        RuleFor(request => request.Amount).GreaterThan(0).LessThanOrEqualTo(999999999.99m);
        RuleFor(request => request.Category).NotEmpty().MaximumLength(80);
        RuleFor(request => request.Description).MaximumLength(240);
        RuleFor(request => request.MemberName).MaximumLength(100);
    }
}
