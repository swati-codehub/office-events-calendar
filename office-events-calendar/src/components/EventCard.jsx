
import {
    CalendarDays,
    Clock,
    MapPin
} from "lucide-react";

import { useNavigate } from "react-router-dom";


// Converts 24-hour time into 12-hour AM/PM format
function formatTime(time) {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const hour = Number(hours);
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${minutes} ${period}`;
}


// Shares event details through WhatsApp

function shareEventOnWhatsApp(event) {

    const eventURL = `${window.location.origin}/event/${event.id}`;

    const message = `${event.title}
Date: ${event.date}

${eventURL}`;

    const whatsappURL =
        `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
}



// EventCard Component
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

    const navigate = useNavigate();

    return (
        <div
            className={`event-card ${isCompleted ? "completed-event" : ""}`}
            onClick={() => navigate(`/event/${id}`)}
            style={{ cursor: "pointer" }}
        >

            {showImage && image && (
                <img
                    src={image}
                    alt={title}
                    className="event-image"
                />
            )}

            <h3>{title}</h3>

            {isCompleted && (
                <span className="completed-label">
                    Completed
                </span>
            )}

            <p>{type}</p>

            <p>
                <CalendarDays size={16} className="calendar-icon" />
                {date}
            </p>

            <p>
                <Clock size={16} className="clock-icon" />
                {formatTime(time)}
            </p>

            <p>
                <MapPin size={16} className="venue-icon" />
                {venue}
            </p>

            {description && <p>{description}</p>}

            <div className="event-actions">

                {/* Share event on WhatsApp */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();

                        shareEventOnWhatsApp({
                            id,
                            title,
                            date,
                            venue
                        });
                    }}
                >
                    Share on WhatsApp
                </button>

                {/* Edit event */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onEdit(id);
                    }}
                >
                    Edit
                </button>

                {/* Delete event */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(id);
                    }}
                >
                    Delete
                </button>

            </div>

        </div>
    );
}

export default EventCard;
