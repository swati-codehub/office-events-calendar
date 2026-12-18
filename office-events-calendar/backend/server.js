import { connectDB } from "./db.js";
import http from "node:http";

// Server port number
const PORT = 5000;

// Connect to MongoDB and access events collection
const db = await connectDB();
const eventsCollection = db.collection("events");

// Create HTTP server to handle API requests
const server = http.createServer(async (req, res) => {

    // CORS settings to allow frontend requests
    const allowedOrigins = [
        "http://localhost:5173"
    ];

    const origin = req.headers.origin;

    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    }

    res.setHeader("Vary", "Origin");

    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS"
    );

    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type"
    );

    // Handle preflight requests
    if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }

    // Get the requested API route
    const pathname = new URL(
        req.url,
        `http://${req.headers.host}`
    ).pathname;

    console.log("REQUEST:", req.method, pathname);

    // GET: Fetch all events
    if (req.method === "GET" && pathname === "/api/events") {

        try {
            const events = await eventsCollection.find({}).toArray();

            res.writeHead(200, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                success: true,
                data: events
            }));

        } catch (error) {
            console.error(error);

            res.writeHead(500, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                success: false,
                message: "Error fetching events"
            }));
        }
    }

    // GET: Fetch a single event by ID
else if (
    req.method === "GET" &&
    pathname.startsWith("/api/events/")
) {
    const id = Number(pathname.split("/").pop());

    if (!Number.isSafeInteger(id) || id <= 0) {
        res.writeHead(400, {
            "Content-Type": "application/json"
        });

        return res.end(JSON.stringify({
            success: false,
            message: "Invalid event ID"
        }));
    }

    try {
        const event = await eventsCollection.findOne({
            id: id
        });

        if (!event) {
            res.writeHead(404, {
                "Content-Type": "application/json"
            });

            return res.end(JSON.stringify({
                success: false,
                message: "Event not found"
            }));
        }

        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: true,
            data: event
        }));

    } catch (error) {
        console.error(error);

        res.writeHead(500, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: false,
            message: "Error fetching event"
        }));
    }
}
    // POST: Add a new event
    else if (req.method === "POST" && pathname === "/api/events") {

        let body = "";

        // Collect incoming request data
        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async () => {

            try {
                let newEvent;

                // Convert JSON request data into an object
                try {
                    newEvent = JSON.parse(body);
                } catch {
                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        success: false,
                        message: "Invalid JSON format"
                    }));
                }

                // Validate required event fields
                if (
                    !newEvent ||
                    typeof newEvent !== "object" ||
                    Array.isArray(newEvent) ||
                    typeof newEvent.title !== "string" ||
                    !newEvent.title.trim() ||
                    typeof newEvent.type !== "string" ||
                    !newEvent.type.trim() ||
                    typeof newEvent.date !== "string" ||
                    !newEvent.date.trim()
                ) {
                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        success: false,
                        message: "Valid title, type and date are required"
                    }));
                }

                // Save the new event in MongoDB
                await eventsCollection.insertOne(newEvent);

                res.writeHead(201, {
                    "Content-Type": "application/json"
                });

                res.end(JSON.stringify({
                    success: true,
                    message: "Event created successfully",
                    data: newEvent
                }));

            } catch (error) {
                console.error(error);

                res.writeHead(500, {
                    "Content-Type": "application/json"
                });

                res.end(JSON.stringify({
                    success: false,
                    message: "Error saving event"
                }));
            }
        });
    }

    // PUT: Update an existing event
    else if (
        req.method === "PUT" &&
        pathname.startsWith("/api/events/")
    ) {

        // Extract event ID from the URL
        const id = Number(pathname.split("/").pop());

        // Validate event ID
        if (!Number.isSafeInteger(id) || id <= 0) {
            res.writeHead(400, {
                "Content-Type": "application/json"
            });

            return res.end(JSON.stringify({
                success: false,
                message: "Invalid event ID"
            }));
        }

        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async () => {

            try {
                let updatedData;

                // Parse incoming JSON data
                try {
                    updatedData = JSON.parse(body);
                } catch {
                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        success: false,
                        message: "Invalid JSON format"
                    }));
                }

                // Check that update data is not empty
                if (
                    !updatedData ||
                    typeof updatedData !== "object" ||
                    Array.isArray(updatedData) ||
                    Object.keys(updatedData).length === 0
                ) {
                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        success: false,
                        message: "Update data cannot be empty"
                    }));
                }

                // Allow only these fields to be updated
                const allowedFields = [
                    "title",
                    "type",
                    "date",
                    "time",
                    "venue",
                    "description",
                    "photos"
                ];

                const invalidFields = Object.keys(updatedData).filter(
                    (field) => !allowedFields.includes(field)
                );

                if (invalidFields.length > 0) {
                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        success: false,
                        message: "Invalid update fields",
                        fields: invalidFields
                    }));
                }

                // Validate required fields
                if (
                    ("title" in updatedData &&
                        (typeof updatedData.title !== "string" ||
                            !updatedData.title.trim())) ||

                    ("type" in updatedData &&
                        (typeof updatedData.type !== "string" ||
                            !updatedData.type.trim())) ||

                    ("date" in updatedData &&
                        (typeof updatedData.date !== "string" ||
                            !updatedData.date.trim()))
                ) {
                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        success: false,
                        message: "Title, type and date cannot be empty"
                    }));
                }

                // Validate optional fields
                const optionalFields = [
                    "time",
                    "venue",
                    "description"
                ];

                const invalidValues = optionalFields.filter(
                    (field) =>
                        field in updatedData &&
                        typeof updatedData[field] !== "string"
                );

                if (invalidValues.length > 0) {
                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    res.end(JSON.stringify({
                        success: false,
                        message: "Optional fields must be strings",
                        fields: invalidValues
                    }));

                    return;
                }

                // Validate photos
if (
    "photos" in updatedData &&
    (
        !Array.isArray(updatedData.photos) ||
        !updatedData.photos.every(
            photo => typeof photo === "string" &&
            photo.startsWith("data:image/")
        )
    )
) {
    res.writeHead(400, {
        "Content-Type": "application/json"
    });

    return res.end(JSON.stringify({
        success: false,
        message: "Invalid photo data"
    }));
}
                // Update event data in MongoDB
                const result = await eventsCollection.updateOne(
                    { id: id },
                    { $set: updatedData }
                );

                // Check whether the event exists
                if (result.matchedCount === 0) {
                    res.writeHead(404, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        success: false,
                        message: "Event not found"
                    }));
                }

                // Fetch the updated event
                const updatedEvent = await eventsCollection.findOne({
                    id: id
                });

                res.writeHead(200, {
                    "Content-Type": "application/json"
                });

                res.end(JSON.stringify({
                    success: true,
                    message: "Event updated successfully",
                    data: updatedEvent
                }));

            } catch (error) {
                console.error(error);

                res.writeHead(500, {
                    "Content-Type": "application/json"
                });

                res.end(JSON.stringify({
                    success: false,
                    message: "Error updating event"
                }));
            }
        });
    }

    // DELETE: Delete an existing event
    else if (
        req.method === "DELETE" &&
        pathname.startsWith("/api/events/")
    ) {

        // Extract and validate event ID
        const id = Number(pathname.split("/").pop());

        if (!Number.isSafeInteger(id) || id <= 0) {
            res.writeHead(400, {
                "Content-Type": "application/json"
            });

            return res.end(JSON.stringify({
                success: false,
                message: "Invalid event ID"
            }));
        }

        try {
            // Delete event from MongoDB
            const result = await eventsCollection.deleteOne({
                id: id
            });

            // Check whether the event was deleted
            if (result.deletedCount === 0) {
                res.writeHead(404, {
                    "Content-Type": "application/json"
                });

                return res.end(JSON.stringify({
                    success: false,
                    message: "Event not found"
                }));
            }

            res.writeHead(200, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                success: true,
                message: "Event deleted successfully"
            }));

        } catch (error) {
            console.error(error);

            res.writeHead(500, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                success: false,
                message: "Error deleting event"
            }));
        }
    }

    // Handle unknown API routes
    else {
        res.writeHead(404, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            success: false,
            message: "Route not found"
        }));
    }

});

// Start the backend server
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});