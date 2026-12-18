// Generated from ruku-bookings.ui.json, extracted from the Ruku Bookings source.
using Microsoft.Playwright;
using RukuBookings.E2E.Support;

namespace RukuBookings.E2E.PageObjects;

public class NotificationsPage(PlaywrightContext context) : BasePage(context)
{
    // base/base.component.ts (MatSnackBar)
    private ILocator Toast => _page.Locator("mat-snack-bar-container");

    /** Every message the components pass to showToast(), so a step can only expect one that exists. */
    public static readonly IReadOnlyList<string> KnownMessages =
    [
        "Image upload failed — service will be saved without image.",
        "Please fill in all required fields correctly.",
        "Service Added/Updated Successfully!",
        "A service with this name already exists.",
        "Error Adding Service",
        "Error loading existing services",
        "Service loaded for editing. Update the details and click \"Update Service\".",
        "Service deleted successfully!",
        "Error deleting services",
        "Error deleting service",
        "End date must be after start date",
        "Availability Added/Updated Successfully!",
        "Error Adding Availability",
        "Availability Dates collide with existing availability.",
        "Error loading existing availabilities",
        "Availability loaded for editing. Update the details and click \"Update Availability\".",
        "Availability deleted successfully!",
        "Error deleting availability",
        "Error loading existing schedules",
        "Error loading available services for date",
        "Schedule Added Successfully!",
        "Error Adding Schedule",
        "Schedule not found for update.",
        "Schedule Updated Successfully!",
        "Error Updating Schedule",
        "Error Adding/Updating Schedule",
        "Could not identify that schedule for editing.",
        "Schedule loaded for editing. Update the details and click \"Update Schedule\".",
        "Schedule deleted successfully!",
        "Error deleting schedule"
    ];

    public async Task ExpectMessage(string message, int timeoutMs = 5000)
    {
        // Toasts close on their own, so collect every one that appears while waiting:
        // a failure then says what the person actually saw.
        var seen = new List<string>();
        var clock = System.Diagnostics.Stopwatch.StartNew();
        while (clock.ElapsedMilliseconds < timeoutMs)
        {
            foreach (var text in await Toast.AllInnerTextsAsync())
            {
                var shown = text.Trim();
                if (shown.Contains(message)) return;
                if (shown.Length > 0 && !seen.Contains(shown)) seen.Add(shown);
            }
            await Task.Delay(100);
        }
        throw new PlaywrightException($"Expected the message \"{message}\". Shown instead: [{string.Join(" | ", seen)}]");
    }
}
