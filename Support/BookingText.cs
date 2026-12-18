using System.Diagnostics;
using System.Globalization;

namespace RukuBookings.E2E.Support;

/// <summary>
/// Bridges the use-case flow's wording and what the app shows: "15 Jan" is the next 15 January
/// still in the future, "9 AM" is the "9:00 AM - 10:00 AM" slot.
/// </summary>
public static class BookingText
{
    private static readonly CultureInfo En = CultureInfo.GetCultureInfo("en-US");

    /// <summary>"15 Jan" → the next 15 January after today (availability must start after today).</summary>
    public static DateTime Date(string dayMonth)
    {
        var parsed = DateTime.ParseExact(dayMonth, "d MMM", En);
        var date = new DateTime(DateTime.Today.Year, parsed.Month, parsed.Day);
        return date > DateTime.Today ? date : date.AddYears(1);
    }

    /// <summary>A day in the same month and year as <paramref name="reference"/>, e.g. the "10" in "10–20 Jan".</summary>
    public static DateTime DayOf(DateTime reference, int day) => new(reference.Year, reference.Month, day);

    /// <summary>What the Material datepicker input accepts.</summary>
    public static string Input(DateTime date) => date.ToString("M/d/yyyy", En);

    /// <summary>How booking cards show a date: "Jan 15, 2027".</summary>
    public static string Card(DateTime date) => date.ToString("MMM d, yyyy", En);

    /// <summary>"9 AM" → "9:00 AM", the start of the slot label the app shows.</summary>
    public static string SlotStart(string time)
    {
        var t = DateTime.ParseExact(time.Replace(" ", ""), new[] { "htt", "h:mmtt" }, En);
        return t.ToString("h:mm tt", En);
    }

    /// <summary>"9 AM" → "9:00 AM - 10:00 AM", the full slot label.</summary>
    public static string Slot(string time)
    {
        var start = DateTime.ParseExact(SlotStart(time), "h:mm tt", En);
        return $"{start.ToString("h:mm tt", En)} - {start.AddHours(1).ToString("h:mm tt", En)}";
    }

    /// <summary>
    /// The UI loads lists asynchronously, so a check reads until it holds or times out,
    /// then fails with what it last saw.
    /// </summary>
    public static async Task<T> Eventually<T>(Func<Task<T>> read, Func<T, bool> holds, string expectation, int timeoutMs = 10000)
    {
        var clock = Stopwatch.StartNew();
        T last;
        do
        {
            last = await read();
            if (holds(last)) return last;
            await Task.Delay(250);
        } while (clock.ElapsedMilliseconds < timeoutMs);

        var seen = last is System.Collections.IEnumerable list and not string
            ? $"[{string.Join(" | ", list.Cast<object>())}]"
            : $"{last}";
        Assert.Fail($"Expected {expectation}. Last seen: {seen}");
        return last;
    }
}
