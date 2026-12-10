import { useState, useEffect } from "react";

function AddEvent({ onAddEvent, onCancel, initialData }) {

    const emptyForm = {
        title: "",
        type: "Workshop",
        date: "",
        time: "",
        venue: "",
        description: ""
    };

    const [formData, setFormData] = useState(
        initialData || emptyForm
    );

    useEffect(() => {
        setFormData(initialData || emptyForm);
    }, [initialData]);

    function handleChange(e) {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    }

    function handleSubmit(e) {
        e.preventDefault();
        onAddEvent(formData);
        setFormData(emptyForm);
    }

    return (
        <div className="form-container">

            <h2>{initialData ? "Edit Event" : "Add New Event"}</h2>

            <form onSubmit={handleSubmit}>

                <label>Event Name</label>
                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter event name"
                    required
                />

                <label>Event Type</label>
                <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                >
                    <option>Workshop</option>
                    <option>College Visit</option>
                    <option>Hackathon</option>
                </select>

                <label>Event Date</label>
                <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                />

                <label>Event Time</label>
                <input
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    required
                />

                <label>Venue</label>
                <input
                    type="text"
                    name="venue"
                    value={formData.venue}
                    onChange={handleChange}
                    placeholder="Enter venue"
                    required
                />

                <label>Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter event details"
                    rows="3"
                />

                <button type="submit">
                    {initialData ? "Update Event" : "Save Event"}
                </button>

                <button type="button" onClick={onCancel}>
                    Cancel
                </button>

            </form>

        </div>
    );
}

export default AddEvent;