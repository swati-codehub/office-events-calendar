
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function EventDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:5000/api/events/${id}`)
            .then(res => res.json())
            .then(result => {
                if (result.success) {
                    setEvent(result.data);
                }
            })
            .catch(error => console.error(error))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <h2>Loading event...</h2>;
    if (!event) return <h2>Event not found</h2>;

    return (
        <div className="event-details-page">

            <div className="event-details-header">
                <div>
                    <h1>Event Details</h1>
                    <p>View complete information about this event.</p>
                </div>

                <button onClick={() => navigate(-1)}>
                    Back
                </button>
            </div>

            <div className="event-details-card">

                <h2>{event.title}</h2>

                <div className="event-details-grid">

                    <div>
                        <span>Event Type</span>
                        <p>{event.type}</p>
                    </div>

                    <div>
                        <span>Date</span>
                        <p>{event.date}</p>
                    </div>

                    <div>
                        <span>Time</span>
                        <p>{event.time}</p>
                    </div>

                    <div>
                        <span>Venue</span>
                        <p>{event.venue}</p>
                    </div>

                </div>

                <div className="event-description">
                    <span>Description</span>
                    <p>{event.description}</p>
                </div>

                {/* Event Photos */}

                <div className="event-photos-section">

                    <div className="event-photos-header">
                        <div>
                            <h2>Event Photos</h2>
                            <p>Photos from this event.</p>
                        </div>
                    </div>

                    <div className="event-photo-gallery">

                        {event.photos && event.photos.length > 0 ? (

                            event.photos.map((photo, index) => (
                                <div
                                    className="event-photo-item"
                                    key={index}
                                >
                                    <img
                                        src={photo}
                                        alt={`Event ${index + 1}`}
                                    />
                                </div>
                            ))

                        ) : (
                            <p className="no-event-photos">
                                No photos uploaded yet.
                            </p>
                        )}

                    </div>

                </div>

            </div>
        </div>
    );
}

export default EventDetails;
