using Reqnroll;
using Reqnroll.Bindings;

namespace RukuBookings.E2E.Support;

[AttributeUsage(AttributeTargets.Method, AllowMultiple = false)]
public class PrepareAttribute(string expression) : StepDefinitionBaseAttribute(expression, [StepDefinitionType.Given]) { }
