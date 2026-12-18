// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
// Each locator cites the template line it came from; regenerate rather than edit by hand.
using Microsoft.Playwright;
using RukuBookings.E2E.Support;

namespace RukuBookings.E2E.PageObjects;

public class ServiceManagerPage(PlaywrightContext context) : BasePage(context)
{
    // pages/feature/feature.component.html:3
    private ILocator ServiceManagerTab => _page.GetByRole(AriaRole.Button, new() { Name = "Service Manager", Exact = true });
    // components/service-manager/service-manager.component.html:36
    private ILocator TitleField => _page.GetByLabel("Title");
    // components/service-manager/service-manager.component.html:50
    private ILocator ChooseAnImageToRepresentYourServiceField => _page.GetByLabel("Choose an image to represent your service");
    // components/service-manager/service-manager.component.html:68
    private ILocator DescriptionField => _page.GetByLabel("Description");
    // components/service-manager/service-manager.component.html:131
    private ILocator PlanNameField => _page.GetByLabel("Plan Name");
    // components/service-manager/service-manager.component.html:140
    private ILocator InitialSetupFeeField => _page.GetByLabel("Initial Setup Fee");
    // components/service-manager/service-manager.component.html:148
    private ILocator MonthlySubscriptionField => _page.GetByLabel("Monthly Subscription");
    // components/service-manager/service-manager.component.html:107
    private ILocator AddFeatureButton => _page.GetByRole(AriaRole.Button, new() { Name = "Add Feature", Exact = true });
    // components/service-manager/service-manager.component.html:182
    private ILocator AddPlanFeatureButton => _page.GetByRole(AriaRole.Button, new() { Name = "Add Plan Feature", Exact = true });
    // components/service-manager/service-manager.component.html:191
    private ILocator RemovePlanButton => _page.GetByRole(AriaRole.Button, new() { Name = "Remove Plan", Exact = true });
    // components/service-manager/service-manager.component.html:201
    private ILocator AddPricingPlanButton => _page.GetByRole(AriaRole.Button, new() { Name = "Add Pricing Plan", Exact = true });
    // components/service-manager/service-manager.component.html:213 (text set at components/service-manager/service-manager.component.ts:41)
    private ILocator AddServiceButton => _page.GetByRole(AriaRole.Button, new() { Name = "Add Service", Exact = true });
    // components/service-manager/service-manager.component.html:213 (text set at components/service-manager/service-manager.component.ts:275)
    private ILocator UpdateServiceButton => _page.GetByRole(AriaRole.Button, new() { Name = "Update Service", Exact = true });
    // components/service-manager/service-manager.component.html:6
    private ILocator Cards => _page.Locator("app-horizontal-card-list mat-card");

    public async Task Open()
    {
        await ServiceManagerTab.ClickAsync();
        await _page.WaitForLoadStateAsync(LoadState.NetworkIdle);   // the screen loads its data when it opens
    }

    public async Task FillTitle(string value)
    {
        await TitleField.FillAsync(value);
    }

    public async Task FillChooseAnImageToRepresentYourService(string value)
    {
        await ChooseAnImageToRepresentYourServiceField.FillAsync(value);
    }

    public async Task FillDescription(string value)
    {
        await DescriptionField.FillAsync(value);
    }

    public async Task FillPlanName(string value)
    {
        await PlanNameField.FillAsync(value);
    }

    public async Task FillInitialSetupFee(string value)
    {
        await InitialSetupFeeField.FillAsync(value);
    }

    public async Task FillMonthlySubscription(string value)
    {
        await MonthlySubscriptionField.FillAsync(value);
    }

    public async Task ClickAddFeature()
    {
        await AddFeatureButton.ClickAsync();
    }

    public async Task ClickAddPlanFeature()
    {
        await AddPlanFeatureButton.ClickAsync();
    }

    public async Task ClickRemovePlan()
    {
        await RemovePlanButton.ClickAsync();
    }

    public async Task ClickAddPricingPlan()
    {
        await AddPricingPlanButton.ClickAsync();
    }

    public async Task ClickAddService()
    {
        await AddServiceButton.ClickAsync();
    }

    public async Task ClickUpdateService()
    {
        await UpdateServiceButton.ClickAsync();
    }

    public async Task<List<string>> GetCardTexts()
    {
        var cards = await Cards.AllInnerTextsAsync();
        return [.. cards];
    }

    public async Task EditCard(string cardText)
    {
        await Cards.Filter(new() { HasText = cardText }).GetByRole(AriaRole.Button, new() { Name = "Edit" }).ClickAsync();
    }

    public async Task DeleteCard(string cardText)
    {
        SetupDialogHandler();   // Delete asks for confirmation
        await Cards.Filter(new() { HasText = cardText }).GetByRole(AriaRole.Button, new() { Name = "Delete" }).ClickAsync();
    }
}
