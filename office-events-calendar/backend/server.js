import { connectDB } from "./db.js";
import http from "node:http";

const PORT = 5000;

const db = await connectDB();
const eventsCollection = db.collection("events");

const server = http.createServer(async (req, res) => {

    // CORS settings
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



    if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }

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


    // POST: Add new event
    else if (req.method === "POST" && pathname === "/api/events") {

        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async () => {

            try {
                let newEvent;

                // JSON parsing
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

                // Required fields validation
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


    // PUT: Update existing event
    else if (
        req.method === "PUT" &&
        pathname.startsWith("/api/events/")
    ) {

        const id = Number(pathname.split("/").pop());

        // ID validation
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

                // JSON parsing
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

                // Empty body validation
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

                // Allowed fields validation
                const allowedFields = [
                    "title",
                    "type",
                    "date",
                    "time",
                    "venue",
                    "description"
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

                // Required fields validation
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

                // Optional fields validation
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

                    return res.end(JSON.stringify({
                        success: false,
                        message: "Optional fields must be strings",
                        fields: invalidValues
                    }));
                }

                // Update event in MongoDB
                const result = await eventsCollection.updateOne(
                    { id: id },
                    { $set: updatedData }
                );

                if (result.matchedCount === 0) {
                    res.writeHead(404, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        success: false,
                        message: "Event not found"
                    }));
                }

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


    // DELETE: Delete existing event
    else if (
        req.method === "DELETE" &&
        pathname.startsWith("/api/events/")
    ) {

        const id = Number(pathname.split("/").pop());

        // ID validation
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
            const result = await eventsCollection.deleteOne({
                id: id
            });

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


    // Unknown route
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


server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});