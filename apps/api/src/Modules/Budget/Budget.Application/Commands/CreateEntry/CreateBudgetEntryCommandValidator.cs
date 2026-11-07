using FluentValidation;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Commands.CreateEntry;

public sealed class CreateBudgetEntryCommandValidator : AbstractValidator<CreateBudgetEntryCommand>
{
    private const decimal MaxAmount = 999999999.99m;
    private const int MaxCategoryLength = 80;
    private const int MaxDescriptionLength = 240;
    private const int MaxMemberNameLength = 100;

    public CreateBudgetEntryCommandValidator()
    {
        RuleFor(command => command.Scope).Must(scope => Enum.IsDefined(typeof(BudgetScope), scope));

        RuleFor(command => command.Type)
            .Must(type => Enum.IsDefined(typeof(BudgetEntryType), type));

        RuleFor(command => command.Amount).GreaterThan(0).LessThanOrEqualTo(MaxAmount);

        RuleFor(command => command.Category).NotEmpty().MaximumLength(MaxCategoryLength);

        RuleFor(command => command.Description).MaximumLength(MaxDescriptionLength);

        RuleFor(command => command.MemberName).MaximumLength(MaxMemberNameLength);
    }
}
