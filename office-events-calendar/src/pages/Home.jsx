import { useState, useEffect, useRef } from "react";
import Navbar from "../components/Navbar";
import EventCard from "../components/EventCard";
import AddEvent from "./AddEvent";
import Calendar from "../components/Calendar";

function Home() {
    const [events, setEvents] = useState([
        {
            id: 1,
            title: "AI/ML Workshop",
            type: "Workshop",
            date: "2026-12-15",
            time: "10:30",
            venue: "Office",
            image: "/images/technology.jpg"
        },
        {
            id: 2,
            title: "College Visit",
            type: "College Visit",
            date: "2026-12-18",
            time: "12:30",
            venue: "ABC College",
            image: "/images/meeting.jpg"
        },
        {
            id: 3,
            title: "Coding Hackathon",
            type: "Hackathon",
            date: "2026-12-22",
            time: "9:30",
            venue: "Office",
            image: "/images/hackathon.jpg"
        }
    ]);

    const [showForm, setShowForm] = useState(false);
      const [copyMessage, setCopyMessage] = useState("");
    const [searchText, setSearchText] = useState("");
    const [filterType, setFilterType] = useState("All");

    const today = new Date();

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const [selectedDate, setSelectedDate] = useState(todayString);
    const [editingEvent, setEditingEvent] = useState(null);

    const formRef = useRef(null);

    useEffect(() => {
        if (editingEvent && formRef.current) {
            formRef.current.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [editingEvent]);

    // Fetch Events
    useEffect(() => {
        fetch("http://localhost:5000/api/events")
            .then((response) => response.json())
            .then((data) => {
                if (data.success && Array.isArray(data.data)) {
                    setEvents(data.data);
                } else {
                    console.error("Failed to fetch events:", data.message);
                }
            })
            .catch((error) => {
                console.error("Error fetching events:", error);
            });
    }, []);


    // Copy Complete Event List
async function handleCopyEventList() {
    if (events.length === 0) {
        setCopyMessage("No events available to copy.");
        return;
    }

    const sortedEvents = [...events].sort((a, b) =>
        a.date.localeCompare(b.date)
    );

    const eventText = sortedEvents.map((event, index) => {
        const formattedDate = new Date(
            `${event.date}T00:00:00`
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

        return `${index + 1}. ${event.title}
Type: ${event.type}
Date: ${formattedDate}
Time: ${event.time || "Not specified"}
Venue: ${event.venue || "Not specified"}
Description: ${event.description || "Not specified"}`;
    }).join("\n\n");

    const completeList = `OFFICE EVENTS\n\n${eventText}`;

    try {
        await navigator.clipboard.writeText(completeList);
        setCopyMessage("Event list copied successfully!");
    } catch (error) {
        console.error("Copy failed:", error);
        setCopyMessage("Unable to copy event list.");
    }
}

// Share Complete Event List on WhatsApp
function handleWhatsAppShare() {
    if (events.length === 0) {
        setCopyMessage("No events available to share.");
        return;
    }

    const sortedEvents = [...events].sort((a, b) =>
        a.date.localeCompare(b.date)
    );

    const eventText = sortedEvents.map((event, index) => {
        const formattedDate = new Date(
            `${event.date}T00:00:00`
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

        return `${index + 1}. ${event.title}
Type: ${event.type}
Date: ${formattedDate}
Time: ${event.time || "Not specified"}
Venue: ${event.venue || "Not specified"}
Description: ${event.description || "Not specified"}`;
    }).join("\n\n");

    const message = `*OFFICE EVENTS*\n\n${eventText}`;

    const whatsappURL =
        `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
}
    // Add Event
    async function handleAddEvent(newEvent) {
        try {
            const response = await fetch("http://localhost:5000/api/events", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...newEvent,
                    id: Date.now()
                })
            });

            if (!response.ok) {
                throw new Error("Event could not be saved");
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message);
            }

            setEvents((previousEvents) => [
                ...previousEvents,
                result.data
            ]);

            setShowForm(false);

        } catch (error) {
            console.error("Error adding event:", error);
        }
    }

    // Delete Event
  async function handleDeleteEvent(id) {
    try {
        const response = await fetch(
            `http://localhost:5000/api/events/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Event could not be deleted");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message);
        }

        setEvents(previousEvents =>
            previousEvents.filter(event => event.id !== id)
        );

    } catch (error) {
        console.error("Error deleting event:", error);
    }
}
    // Edit Event
    function handleEditEvent(id) {
        const selectedEvent = events.find(
            (event) => event.id === id
        );

        setEditingEvent(selectedEvent);
    }

    // Update Event
    async function handleUpdateEvent(updatedData) {
    try {
        // MongoDB ID fields ko update payload se remove karna
        const eventData = { ...updatedData };
        delete eventData._id;
        delete eventData.id;

        const response = await fetch(
            `http://localhost:5000/api/events/${editingEvent.id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(eventData)
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Event could not be updated");
        }

        const updatedEvent = result.data;

        setEvents((previousEvents) =>
            previousEvents.map((event) =>
                event.id === editingEvent.id ? updatedEvent : event
            )
        );

        setEditingEvent(null);
        setShowForm(false);

    } catch (error) {
        console.error("Error updating event:", error);
    }
}
    // Selected Date Events
    const selectedDateEvents = events.filter(
        (event) => event.date === selectedDate
    );

    // Search and Filter
    const filteredEvents = events.filter((event) => {
        const matchesSearch = event.title
            .toLowerCase()
            .includes(searchText.toLowerCase());

        const matchesType =
            filterType === "All" || event.type === filterType;

        return matchesSearch && matchesType;
    });

    // Upcoming Events
    const upcomingEvents = filteredEvents
        .filter((event) => event.date >= todayString)
        .sort((a, b) => a.date.localeCompare(b.date));

    // Completed Events
    const completedEvents = filteredEvents
        .filter((event) => event.date < todayString)
        .sort((a, b) => b.date.localeCompare(a.date));

    return (
        <div className="app-layout">

            <Navbar />

            <main className="container">

              {/* Page Heading */}
<div className="page-heading">

    <div>
        <h1>Office Events</h1>
        <p>
            Manage and track all office events
            in one place.
        </p>
    </div>

    {/* Heading Buttons */}
    <div className="heading-buttons">

        <button
            className="copy-list-btn"
            onClick={handleCopyEventList}
        >
            Copy Event List
        </button>

        <button
            className="whatsapp-share-btn"
            onClick={handleWhatsAppShare}
        >
            Share on WhatsApp
        </button>

        <button
            className="add-btn"
            onClick={() => {
                setEditingEvent(null);
                setShowForm(true);
            }}
        >
            + Add Event
        </button>

    </div>

    {copyMessage && <p>{copyMessage}</p>}

</div>

                {/* Add and Edit Form */}
                {(showForm || editingEvent) && (
                    <div ref={formRef}>
                        <AddEvent
                            onAddEvent={
                                editingEvent
                                    ? handleUpdateEvent
                                    : handleAddEvent
                            }
                            initialData={editingEvent}
                            onCancel={() => {
                                setShowForm(false);
                                setEditingEvent(null);
                            }}
                        />
                    </div>
                )}

                {/* Calendar */}
                <div id="calendar">
                    <Calendar
                        events={events}
                        selectedDate={selectedDate}
                        onDateSelect={setSelectedDate}
                    />
                </div>

                {/* Selected Date Events */}
                <div className="selected-date-events">
                    <h2>Events on {selectedDate}</h2>

                    {selectedDateEvents.length > 0 ? (
                        <div className="event-list">
                            {selectedDateEvents.map((event) => (
                                <EventCard
                                    key={event.id}
                                    {...event}
                                    onEdit={handleEditEvent}
                                    onDelete={handleDeleteEvent}
                                    isCompleted={event.date < todayString}
                                />
                            ))}
                        </div>
                    ) : (
                        <p>No events scheduled for this date.</p>
                    )}
                </div>

                {/* Search and Filter */}
                <div className="event-controls">
                    <input
                        type="text"
                        placeholder="Search events..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                    />

                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                    >
                        <option value="All">All Events</option>
                        <option value="Workshop">Workshop</option>
                        <option value="College Visit">College Visit</option>
                        <option value="Hackathon">Hackathon</option>
                    </select>
                </div>

                {/* Upcoming Events */}
                <div className="event-section" id="events">
                    <h2>Upcoming Events</h2>

                    {upcomingEvents.length > 0 ? (
                        <div className="event-list">
                            {upcomingEvents.map((event) => (
                                <EventCard
                                    key={event.id}
                                    {...event}
                                    onEdit={handleEditEvent}
                                    onDelete={handleDeleteEvent}
                                    isCompleted={false}
                                    showImage={true}
                                />
                            ))}
                        </div>
                    ) : (
                        <p>No upcoming events.</p>
                    )}
                </div>

                {/* Completed Events */}
                <div className="event-section">
                    <h2>Completed Events</h2>

                    {completedEvents.length > 0 ? (
                        <div className="event-list">
                            {completedEvents.map((event) => (
                                <EventCard
                                    key={event.id}
                                    {...event}
                                    onEdit={handleEditEvent}
                                    onDelete={handleDeleteEvent}
                                    isCompleted={true}
                                />
                            ))}
                        </div>
                    ) : (
                        <p>No completed events.</p>
                    )}
                </div>

            </main>
        </div>
    );
}

export default Home;