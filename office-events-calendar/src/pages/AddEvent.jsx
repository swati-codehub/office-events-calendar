
import { useState, useEffect } from "react";

function AddEvent({ onAddEvent, onCancel, initialData }) {

    const emptyForm = {
        title: "",
        type: "Workshop",
        date: "",
        time: "",
        venue: "",
        description: "",
        photos: []
    };

    const [formData, setFormData] = useState(
        initialData || emptyForm
    );

    useEffect(() => {
        setFormData({
            ...emptyForm,
            ...(initialData || {}),
            photos: initialData?.photos || []
        });
    }, [initialData]);

    function handleChange(e) {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    }

    async function handlePhotoChange(e) {
        const files = Array.from(e.target.files);

        if (formData.photos.length + files.length > 5) {
            alert("You can upload maximum 5 photos.");
            e.target.value = "";
            return;
        }

        const validFiles = files.filter(file => {
            if (!file.type.startsWith("image/")) {
                alert(`${file.name} is not an image.`);
                return false;
            }

            if (file.size > 1024 * 1024) {
                alert(`${file.name} exceeds 1 MB.`);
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
            const newPhotos = await Promise.all(
                validFiles.map(readFile)
            );

            setFormData(prev => ({
                ...prev,
                photos: [...prev.photos, ...newPhotos]
            }));
        } catch (error) {
            alert("Unable to read selected photos.");
        }

        e.target.value = "";
    }

    function removePhoto(index) {
        setFormData(prev => ({
            ...prev,
            photos: prev.photos.filter((_, i) => i !== index)
        }));
    }

    function handleSubmit(e) {
        e.preventDefault();
        onAddEvent(formData);

        if (!initialData) {
            setFormData(emptyForm);
        }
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
                    step="60"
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

                <div className="photo-upload-section">
                    <label>Upload Event Photos</label>

                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoChange}
                    />

                    <p>Maximum 5 photos, 1 MB each.</p>

                    <div className="event-photo-gallery">
                        {formData.photos.map((photo, index) => (
                            <div className="event-photo-item" key={index}>
                                <img src={photo} alt={`Event ${index + 1}`} />

                                <button
                                    type="button"
                                    onClick={() => removePhoto(index)}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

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
