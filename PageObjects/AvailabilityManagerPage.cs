// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
// Each locator cites the template line it came from; regenerate rather than edit by hand.
using Microsoft.Playwright;
using RukuBookings.E2E.Support;

namespace RukuBookings.E2E.PageObjects;

public class AvailabilityManagerPage(PlaywrightContext context) : BasePage(context)
{
    // pages/feature/feature.component.html:4
    private ILocator AvailabilityManagerTab => _page.GetByRole(AriaRole.Button, new() { Name = "Availability Manager", Exact = true });
    // components/availability-manager/availability-manager.component.html:39
    private ILocator StartDateField => _page.GetByRole(AriaRole.Textbox, new() { Name = "Start Date", Exact = true });
    // components/availability-manager/availability-manager.component.html:58
    private ILocator EndDateField => _page.GetByRole(AriaRole.Textbox, new() { Name = "End Date", Exact = true });
    // components/availability-manager/availability-manager.component.html:77
    private ILocator ServicesOptions => _page.Locator(".services-grid button");
    // components/availability-manager/availability-manager.component.html:95
    private ILocator TimeslotsOptions => _page.Locator(".timeslot-grid button");
    // components/availability-manager/availability-manager.component.html:113 (text set at components/availability-manager/availability-manager.component.ts:34)
    private ILocator AddAvailabilityButton => _page.GetByRole(AriaRole.Button, new() { Name = "Add Availability", Exact = true });
    // components/availability-manager/availability-manager.component.html:113 (text set at components/availability-manager/availability-manager.component.ts:239)
    private ILocator UpdateAvailabilityButton => _page.GetByRole(AriaRole.Button, new() { Name = "Update Availability", Exact = true });
    // components/availability-manager/availability-manager.component.html:6
    private ILocator Cards => _page.Locator("app-horizontal-card-list mat-card");

    public async Task Open()
    {
        await AvailabilityManagerTab.ClickAsync();
        await _page.WaitForLoadStateAsync(LoadState.NetworkIdle);   // the screen loads its data when it opens
    }

    public async Task FillStartDate(string value)
    {
        await StartDateField.FillAsync(value);
        await StartDateField.BlurAsync();   // the datepicker validates on blur
    }

    public async Task FillEndDate(string value)
    {
        await EndDateField.FillAsync(value);
        await EndDateField.BlurAsync();   // the datepicker validates on blur
    }

    public async Task PickService(string option)
    {
        await ServicesOptions.Filter(new() { HasText = option }).ClickAsync();
    }

    public async Task<List<string>> GetServiceOptions()
    {
        var options = await ServicesOptions.AllInnerTextsAsync();
        return [.. options.Select(o => o.Trim())];
    }

    public async Task PickTimeslot(string option)
    {
        await TimeslotsOptions.Filter(new() { HasText = option }).ClickAsync();
    }

    public async Task<List<string>> GetTimeslotOptions()
    {
        var options = await TimeslotsOptions.AllInnerTextsAsync();
        return [.. options.Select(o => o.Trim())];
    }

    public async Task ClickAddAvailability()
    {
        await AddAvailabilityButton.ClickAsync();
    }

    public async Task ClickUpdateAvailability()
    {
        await UpdateAvailabilityButton.ClickAsync();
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
