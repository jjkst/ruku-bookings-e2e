// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
// Each locator cites the template line it came from; regenerate rather than edit by hand.
using Microsoft.Playwright;
using RukuBookings.E2E.Support;

namespace RukuBookings.E2E.PageObjects;

public class ScheduleManagerPage(PlaywrightContext context) : BasePage(context)
{
    // pages/feature/feature.component.html:5
    private ILocator ScheduleManagerTab => _page.GetByRole(AriaRole.Button, new() { Name = "Schedule Manager", Exact = true });
    // components/schedule-manager/schedule-manager.component.html:40
    private ILocator ContactNameField => _page.GetByLabel("Contact Name");
    // components/schedule-manager/schedule-manager.component.html:55
    private ILocator ChooseADateField => _page.GetByRole(AriaRole.Textbox, new() { Name = "Choose a date", Exact = true });
    // components/schedule-manager/schedule-manager.component.html:113
    private ILocator NoteOptionalField => _page.GetByLabel("Note (Optional)");
    // components/schedule-manager/schedule-manager.component.html:76
    private ILocator ServicesOptions => _page.Locator(".services-grid button");
    // components/schedule-manager/schedule-manager.component.html:94
    private ILocator TimeslotsOptions => _page.Locator(".timeslot-grid button");
    // components/schedule-manager/schedule-manager.component.html:123 (text set at components/schedule-manager/schedule-manager.component.ts:37)
    private ILocator AddScheduleButton => _page.GetByRole(AriaRole.Button, new() { Name = "Add Schedule", Exact = true });
    // components/schedule-manager/schedule-manager.component.html:123 (text set at components/schedule-manager/schedule-manager.component.ts:340)
    private ILocator UpdateScheduleButton => _page.GetByRole(AriaRole.Button, new() { Name = "Update Schedule", Exact = true });
    // components/schedule-manager/schedule-manager.component.html:6
    private ILocator Cards => _page.Locator("app-horizontal-card-list mat-card");

    public async Task Open()
    {
        await ScheduleManagerTab.ClickAsync();
        await _page.WaitForLoadStateAsync(LoadState.NetworkIdle);   // the screen loads its data when it opens
    }

    public async Task FillContactName(string value)
    {
        await ContactNameField.FillAsync(value);
    }

    public async Task FillChooseADate(string value)
    {
        await ChooseADateField.FillAsync(value);
        await ChooseADateField.BlurAsync();   // the datepicker validates on blur
    }

    public async Task FillNoteOptional(string value)
    {
        await NoteOptionalField.FillAsync(value);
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

    public async Task ClickAddSchedule()
    {
        await AddScheduleButton.ClickAsync();
    }

    public async Task ClickUpdateSchedule()
    {
        await UpdateScheduleButton.ClickAsync();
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
