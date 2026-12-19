
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";


function EditEvent() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        type: "Workshop",
        date: "",
        time: "",
        venue: "",
        description: "",
        photos: []
    });

    const [loading, setLoading] = useState(true);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [saving, setSaving] = useState(false);

    // Fetch event details
    useEffect(() => {
        fetch(`http://localhost:5000/api/events/${id}`)
            .then(res => {
                if (!res.ok) throw new Error("Unable to fetch event");
                return res.json();
            })
            .then(result => {
                if (!result.success) {
                    throw new Error(result.message || "Event not found");
                }

                setFormData({
                    title: result.data.title || "",
                    type: result.data.type || "Workshop",
                    date: result.data.date || "",
                    time: result.data.time || "",
                    venue: result.data.venue || "",
                    description: result.data.description || "",
                    photos: result.data.photos || []
                });
            })
            .catch(error => {
                console.error(error);
                setErrorMessage("Unable to load event details.");
            })
            .finally(() => setLoading(false));
    }, [id]);

    // Handle input changes
    function handleChange(e) {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }

    // Upload photos
    async function handlePhotoChange(e) {
        const files = Array.from(e.target.files);

        if (formData.photos.length + files.length > 5) {
            setErrorMessage("Maximum 5 photos allowed.");
            e.target.value = "";
            return;
        }

        const validFiles = files.filter(file => {
            if (!file.type.startsWith("image/")) {
                setErrorMessage("Please select valid images.");
                return false;
            }

            if (file.size > 1024 * 1024) {
                setErrorMessage("Each photo must be below 1 MB.");
                return false;
            }

            return true;
        });

        const readFile = file => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });

        try {
            const newPhotos = await Promise.all(validFiles.map(readFile));

            setFormData(prev => ({
                ...prev,
                photos: [...prev.photos, ...newPhotos]
            }));

            setErrorMessage("");
        } catch {
            setErrorMessage("Unable to read selected photos.");
        }

        e.target.value = "";
    }

    // Remove photo
    function removePhoto(index) {
        setFormData(prev => ({
            ...prev,
            photos: prev.photos.filter((_, i) => i !== index)
        }));

        setErrorMessage("");
    }

    // Update event
    async function handleSubmit(e) {
        e.preventDefault();

        setSaving(true);
        setErrorMessage("");
        setSuccessMessage("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/events/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Event update failed");
            }

            setSuccessMessage("Event updated successfully!");
            setSaving(false);

            setTimeout(() => {
                navigate("/events");
            }, 1800);

        } catch (error) {
            console.error("Update error:", error);
            setErrorMessage(error.message || "Unable to update event.");
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="app-layout">
                <Navbar activePage="events" />
                <main className="container">
                    <h2>Loading event...</h2>
                </main>
            </div>
        );
    }

    return (
        <div className="app-layout">

            <Navbar activePage="events" />

            <main className="container edit-event-page">

                {/* Page Heading */}
                <div className="page-heading">
                    <div>
                        <h1>Edit Event</h1>
                        <p>Update your event information.</p>
                    </div>
                </div>

                {/* Toast Notification */}
                {successMessage && (
                    <div className="toast-notification success-toast">
                        <span>✓</span>
                        {successMessage}
                    </div>
                )}

                {errorMessage && (
                    <div className="toast-notification error-toast">
                        <span>!</span>
                        {errorMessage}
                    </div>
                )}

                {/* Form and Slider Layout */}
                <div className="edit-event-layout">

                    {/* Left Side - Edit Form */}
                    <div className="edit-event-form-panel">

                        <div className="form-container">
                            <h2>Edit Event Details</h2>

                            <form onSubmit={handleSubmit}>

                                <label>Event Name</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                    disabled={saving}
                                />

                                <label>Event Type</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    disabled={saving}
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
                                    disabled={saving}
                                />

                                <label>Event Time</label>
                                <input
                                    type="time"
                                    name="time"
                                    value={formData.time}
                                    onChange={handleChange}
                                    required
                                    disabled={saving}
                                />

                                <label>Venue</label>
                                <input
                                    type="text"
                                    name="venue"
                                    value={formData.venue}
                                    onChange={handleChange}
                                    required
                                    disabled={saving}
                                />

                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="3"
                                    disabled={saving}
                                />

                                {/* Photo Upload */}
                                <div className="photo-upload-section">
                                    <label>Manage Event Photos</label>

                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handlePhotoChange}
                                        disabled={saving}
                                    />

                                    <p>Maximum 5 photos, 1 MB each.</p>

                                    <div className="event-photo-gallery">
                                        {formData.photos.length > 0 ? (
                                            formData.photos.map((photo, index) => (
                                                <div
                                                    className="event-photo-item"
                                                    key={index}
                                                >
                                                    <img
                                                        src={photo}
                                                        alt={`Event ${index + 1}`}
                                                    />

                                                    <button
                                                        type="button"
                                                        className="remove-photo-btn"
                                                        onClick={() => removePhoto(index)}
                                                        disabled={saving}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            ))
                                        ) : (
                                            <p>No photos added yet.</p>
                                        )}
                                    </div>
                                </div>

                                <div className="edit-form-buttons">
                                    <button type="submit" disabled={saving}>
                                        {saving ? "Updating..." : "Update Event"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => navigate("/events")}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>
                                </div>

                            </form>
                        </div>

                    </div>

                   
                </div>

            </main>
        </div>
    );
}

export default EditEvent;
