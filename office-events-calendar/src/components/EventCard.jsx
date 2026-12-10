function formatTime(time) {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const hour = Number(hours);
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${minutes} ${period}`;
}



// Share Individual Event on WhatsApp
function shareEventOnWhatsApp(event) {
    const eventDate = new Date(
        `${event.date}T00:00:00`
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const message = `*OFFICE EVENT DETAILS*

*Title:* ${event.title}
*Type:* ${event.type}
*Date:* ${eventDate}
*Time:* ${formatTime(event.time) || "Not specified"}
*Venue:* ${event.venue || "Not specified"}
*Description:* ${event.description || "Not specified"}`;

    const whatsappURL =
        `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
}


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
        <div className={`event-card ${isCompleted ? "completed-event" : ""}`}>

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
            <p>📅 {date}</p>
            <p>🕒 {formatTime(time)}</p>
            <p>📍 {venue}</p>

            {description && <p>{description}</p>}

            <div className="event-actions">

                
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

                <button onClick={() => onEdit(id)}>
                    Edit
                </button>

                <button onClick={() => onDelete(id)}>
                    Delete
                </button>

            </div>

        </div>
    );
}

export default EventCard;