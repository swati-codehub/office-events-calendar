// Importing icons from Lucide React library
import {
    CalendarDays,
    Clock,
    MapPin,
    Tag,
    FileText
} from "lucide-react";


// Converts 24-hour time format into 12-hour AM/PM format
function formatTime(time) {

    // Returns empty string if time is not provided
    if (!time) return "";

    // Separates hours and minutes
    const [hours, minutes] = time.split(":");

    // Converts hours into a number
    const hour = Number(hours);

    // Determines AM or PM
    const period = hour >= 12 ? "PM" : "AM";

    // Converts 24-hour format into 12-hour format
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${minutes} ${period}`;
}


// Shares individual event details through WhatsApp
function shareEventOnWhatsApp(event) {

    // Converts event date into a readable Indian date format
    const eventDate = new Date(
        `${event.date}T00:00:00`
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    // Creates a formatted message containing event details
    const message = `*OFFICE EVENT DETAILS*

*Title:* ${event.title}
*Type:* ${event.type}
*Date:* ${eventDate}
*Time:* ${formatTime(event.time) || "Not specified"}
*Venue:* ${event.venue || "Not specified"}
*Description:* ${event.description || "Not specified"}`;

    // Encodes the message and creates a WhatsApp sharing URL
    const whatsappURL =
        `https://wa.me/?text=${encodeURIComponent(message)}`;

    // Opens WhatsApp in a new tab with the event details
    window.open(whatsappURL, "_blank", "noopener,noreferrer");
}


// EventCard component receives event details and functions through props
function EventCard({
    id,
    title,
    type,
    date,
    time,
    venue,
    description,
    image,
    showImage = false,
    onEdit,
    onDelete,
    isCompleted
}) {

    return (
        // Displays event card and applies completed-event styling conditionally
        <div className={`event-card ${isCompleted ? "completed-event" : ""}`}>

            {/* Displays event image only when showImage and image are available */}
            {showImage && image && (
                <img
                    src={image}
                    alt={title}
                    className="event-image"
                />
            )}

            {/* Displays event title */}
            <h3>{title}</h3>

            {/* Displays Completed label for past events */}
            {isCompleted && (
                <span className="completed-label">
                    Completed
                </span>
            )}

            {/* Displays event type */}
            <p>{type}</p>

            {/* Displays event date with calendar icon */}
            <p>
                <CalendarDays size={16} className="calendar-icon" />
                {date}
            </p>

            {/* Displays event time with clock icon */}
            <p>
                <Clock size={16} className="clock-icon" />
                {formatTime(time)}
            </p>

            {/* Displays event venue with location icon */}
            <p>
                <MapPin size={16} className="venue-icon" />
                {venue}
            </p>

            {/* Displays description only when available */}
            {description && <p>{description}</p>}

            {/* Contains buttons for event actions */}
            <div className="event-actions">

                {/* Shares the current event details on WhatsApp */}
                <button onClick={() => shareEventOnWhatsApp({
                    title,
                    type,
                    date,
                    time,
                    venue,
                    description
                })}>
                    Share on WhatsApp
                </button>

                {/* Calls parent component's edit function with event ID */}
                <button onClick={() => onEdit(id)}>
                    Edit
                </button>

                {/* Calls parent component's delete function with event ID */}
                <button onClick={() => onDelete(id)}>
                    Delete
                </button>

            </div>

        </div>
    );
}

// Exports EventCard so it can be reused in other components
export default EventCard;