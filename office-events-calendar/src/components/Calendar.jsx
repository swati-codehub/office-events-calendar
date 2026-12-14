import { useState } from "react";

// Calendar component receives events and selected date from parent component
function Calendar({ events, selectedDate, onDateSelect }) {

    // Stores the currently displayed month
    const [currentMonth, setCurrentMonth] = useState(new Date());

    // Gets the current year and month
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    // Gets the first day and total number of days in the month
    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Adjusts the calendar to start from Monday
    const startingDay = (firstDay.getDay() + 6) % 7;

    // Creates empty spaces before the first date and adds all month dates
    const days = [
        ...Array(startingDay).fill(null),
        ...Array.from({ length: totalDays }, (_, i) => i + 1)
    ];

    // Converts a date into YYYY-MM-DD format
    function formatDate(day) {
        const mm = String(month + 1).padStart(2, "0");
        const dd = String(day).padStart(2, "0");

        return `${year}-${mm}-${dd}`;
    }

    // Navigates to the previous month
    function previousMonth() {
        setCurrentMonth(new Date(year, month - 1, 1));
    }

    // Navigates to the next month
    function nextMonth() {
        setCurrentMonth(new Date(year, month + 1, 1));
    }

    // Gets today's date in YYYY-MM-DD format
    const today = new Date();

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    return (
        <div className="calendar-container">

            {/* Calendar header with previous and next month buttons */}
            <div className="calendar-header">

                <button onClick={previousMonth}>←</button>

                {/* Displays the current month name and year */}
                <h2>
                    {currentMonth.toLocaleString("en-US", {
                        month: "long",
                        year: "numeric"
                    })}
                </h2>

                <button onClick={nextMonth}>→</button>
            </div>

            <div className="calendar-grid">

                {/* Displays weekday names from Monday to Sunday */}
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                    <div className="calendar-weekday" key={day}>
                        {day}
                    </div>
                ))}

                {/* Displays all dates of the selected month */}
                {days.map((day, index) => {

                    // Creates empty spaces before the first date
                    if (day === null) {
                        return <div className="calendar-empty" key={index}></div>;
                    }

                    // Formats the current calendar date
                    const date = formatDate(day);

                    // Checks whether the date contains completed events
                    const hasCompletedEvent = events.some(
                        (event) => event.date === date && event.date < todayString
                    );

                    // Checks whether the date contains upcoming events
                    const hasUpcomingEvent = events.some(
                        (event) => event.date === date && event.date >= todayString
                    );

                    // Checks whether the date is today or selected by the user
                    const isToday = date === todayString;
                    const isSelected = date === selectedDate;

                    return (
                        // Handles date selection and applies conditional CSS classes
                        <button
                            key={date}
                            className={`calendar-day
                                ${isToday ? "today" : ""}
                                ${isSelected ? "selected" : ""}
                            `}
                            onClick={() => onDateSelect(date)}
                        >
                            {day}

                            {/* Displays a dot for completed events */}
                            {hasCompletedEvent && (
                                <span className="event-dot completed-dot"></span>
                            )}

                            {/* Displays a dot for upcoming events */}
                            {hasUpcomingEvent && (
                                <span className="event-dot"></span>
                            )}

                        </button>
                    );
                })}

            </div>
        </div>
    );
}

export default Calendar;