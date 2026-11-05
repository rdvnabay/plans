using FluentValidation;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.CreateEntry;

public sealed class CreateBudgetEntryCommandValidator : AbstractValidator<CreateBudgetEntryCommand>
{
    public CreateBudgetEntryCommandValidator()
    {
        RuleFor(command => command.Scope)
            .Must(scope => Enum.IsDefined(typeof(BudgetScope), scope));

        RuleFor(command => command.Type)
            .Must(type => Enum.IsDefined(typeof(BudgetEntryType), type));

        RuleFor(command => command.Amount)
            .GreaterThan(0)
            .LessThanOrEqualTo(999999999.99m);

        RuleFor(command => command.Category)
            .NotEmpty()
            .MaximumLength(80);

        RuleFor(command => command.Description)
            .MaximumLength(240);

        RuleFor(command => command.MemberName)
            .MaximumLength(100);
    }
}
