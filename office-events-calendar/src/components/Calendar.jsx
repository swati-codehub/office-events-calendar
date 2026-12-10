import { useState } from "react";

function Calendar({ events, selectedDate, onDateSelect }) {

    const [currentMonth, setCurrentMonth] = useState(new Date());

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Monday se calendar start karne ke liye
    const startingDay = (firstDay.getDay() + 6) % 7;

    const days = [
        ...Array(startingDay).fill(null),
        ...Array.from({ length: totalDays }, (_, i) => i + 1)
    ];

    function formatDate(day) {
        const mm = String(month + 1).padStart(2, "0");
        const dd = String(day).padStart(2, "0");

        return `${year}-${mm}-${dd}`;
    }

    function previousMonth() {
        setCurrentMonth(new Date(year, month - 1, 1));
    }

    function nextMonth() {
        setCurrentMonth(new Date(year, month + 1, 1));
    }

    const today = new Date();
    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    return (
        <div className="calendar-container">

            <div className="calendar-header">
                <button onClick={previousMonth}>←</button>

                <h2>
                    {currentMonth.toLocaleString("en-US", {
                        month: "long",
                        year: "numeric"
                    })}
                </h2>

                <button onClick={nextMonth}>→</button>
            </div>

            <div className="calendar-grid">

                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                    <div className="calendar-weekday" key={day}>
                        {day}
                    </div>
                ))}

                {days.map((day, index) => {

                    if (day === null) {
                        return <div className="calendar-empty" key={index}></div>;
                    }

                    const date = formatDate(day);


                    const hasCompletedEvent = events.some(
                        (event) => event.date == date && event.date <todayString
                    );
                    const hasUpcomingEvent = events.some(
                        (event) => event.date === date && event.date >=todayString
                    )

                    const isToday = date === todayString;
                    const isSelected = date === selectedDate;

                    return (
                        <button
                            key={date}
                            className={`calendar-day
                                ${isToday ? "today" : ""}
                                ${isSelected ? "selected" : ""}
                            `}
                            onClick={() => onDateSelect(date)}
                        >
                            {day}

                            {hasCompletedEvent && (
                                <span className="event-dot completed-dot" ></span>
                            )}

                            {hasUpcomingEvent &&(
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



